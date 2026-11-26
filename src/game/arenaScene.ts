import Phaser from 'phaser';
import { worlds, type Persona } from '../data/worlds';
import { barriers, decoyPoint, distance, findPath, pickupPoints, project, start, terminal, trainingTerminal, unproject, viewHeight, walkable, width, type Point } from './map';
import { useSession, type GraphicsQuality, type Run } from './session';
import { character, makeFloor, makeFurniture, pickupArt, stationArt, themes } from './voxelArt';
import { playSound } from './sound';

export type ArenaInput = { direction: Point; interact: boolean };
export type Location = { point: Point; near: boolean; camera: Point };
const gold = 0xf9d77e;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function launchArena(parent: HTMLElement, input: ArenaInput, practice: boolean, onLocation: (info: Location) => void) {
  const initial = useSession.getState().run!;
  const world = worlds[initial.persona];
  const persona = initial.persona;
  const mission = world.missions[initial.stage === 2 ? 0 : initial.stage];
  const station = practice ? trainingTerminal : terminal;
  const walls = practice ? [{x:236,y:128,w:112,h:54},{x:428,y:310,w:103,h:50}] : barriers[persona];
  const label = practice ? 'Practice workstation' : mission.station;
  const reduce = reducedMotion();

  class VoxelScene extends Phaser.Scene {
    private point = { ...start };
    private route: Point[] = [];
    private walkToStation = false;
    private cameraShift = { x: 0, y: 0 };
    private furniture: Phaser.GameObjects.Graphics[] = [];
    private ground!: Phaser.GameObjects.Image;
    private groundKey = 'voxel-ground';
    private currentQuality!: GraphicsQuality;
    private actor!: Phaser.GameObjects.Graphics;
    private desk!: Phaser.GameObjects.Graphics;
    private overlay!: Phaser.GameObjects.Graphics;
    private guide!: Phaser.GameObjects.Text;
    private names: Phaser.GameObjects.Text[] = [];
    private objects!: Phaser.GameObjects.Graphics[];
    private controls!: Record<string, Phaser.Input.Keyboard.Key>;
    private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
    private shown = '';
    private frameLocation = '';
    private stepsAt = 0;
    private facing = 1;
    private activated = false;
    private recovery = 0;

    create() {
      this.cameras.main.setBackgroundColor(themes[persona].sky);
      this.ground = this.add.image(0,0,'__WHITE').setOrigin(0);
      this.refreshTerrain(useSession.getState().quality);
      this.actor = this.add.graphics();
      this.desk = this.add.graphics().setDepth(project({x:station.x,y:station.y-13}).y);
      stationArt(this.desk,station,persona,false);
      this.overlay = this.add.graphics().setDepth(1000);
      this.add.text(34, 25, world.location.toUpperCase(), {
        fontFamily: 'monospace', fontStyle: 'bold', fontSize: '16px', color: '#f5db9e',
      }).setDepth(1002).setScrollFactor(0);
      this.add.text(34, 48, practice ? 'FIELD TRAINING' : 'NEUROVERSE', {
        fontFamily: 'monospace', fontSize: '12px', color: '#d7c9a8',
      }).setDepth(1002).setScrollFactor(0);
      this.guide = this.add.text(26, viewHeight - 37, '', this.textStyle(14)).setDepth(1002).setScrollFactor(0);
      const hasDecoy = !practice && Boolean(mission.decoy);
      const points = practice ? [station] : [...pickupPoints.slice(0, mission.items.length), ...(hasDecoy ? [decoyPoint] : []), station];
      this.objects = points.map(point => this.add.graphics().setDepth(project(point).y + 2));
      this.names = points.map((point,index) => {
        const anchor = project(point,29);
        const text = practice ? label : mission.items[index] ?? (hasDecoy && index === mission.items.length ? mission.decoy! : label);
        return this.add.text(anchor.x,anchor.y,text,this.textStyle(14)).setOrigin(.5,1).setDepth(1001);
      });
      this.controls = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
      this.arrows = this.input.keyboard!.createCursorKeys();
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        const run = useSession.getState().run;
        if (!run || !this.isControllable(run)) return;
        const screen = {x:pointer.worldX,y:pointer.worldY};
        const displayStation = project(station);
        const selectedStation = distance(screen,displayStation) < 30 || distance(screen,project(station,34)) < 29;
        const selected = !practice && mission.items.findIndex((item,index) => !run.collected.includes(item) &&
          distance(screen,project(pickupPoints[index],24)) < 24);
        const to = selectedStation ? station : typeof selected === 'number' && selected >= 0 ? pickupPoints[selected] : unproject(screen);
        if (practice && (to.x > 518 || to.y > 345)) return;
        this.route = findPath(this.point,to,walls);
        this.walkToStation = selectedStation && (!practice || run.tutorial === 'interact');
      });
    }

    private textStyle(size:number) {
      return { fontFamily:'system-ui', fontSize:size+'px', fontStyle:'bold', color:'#fff1ce', backgroundColor:'#222b25', padding:{x:7,y:4} };
    }

    private isControllable(run: Run) {
      if (practice) return run.tutorial === 'move' || run.tutorial === 'navigate' || run.tutorial === 'interact';
      return run.status === 'active' && !run.ready;
    }

    private refreshTerrain(quality: GraphicsQuality) {
      this.currentQuality = quality;
      this.ground.setTexture('__WHITE');
      if (this.textures.exists(this.groundKey)) this.textures.remove(this.groundKey);
      const art = this.make.graphics({x:0,y:0},false);
      makeFloor(art,persona,quality,practice);
      art.generateTexture(this.groundKey,width,viewHeight);
      art.destroy();
      this.ground.setTexture(this.groundKey);
      this.furniture.forEach(object => object.destroy());
      this.furniture = walls.map((wall,index) => {
        const object = this.add.graphics().setDepth(project({x:wall.x+wall.w/2,y:wall.y+wall.h/2}).y);
        makeFurniture(object,persona,wall,index,quality);
        return object;
      });
    }

    private move(delta:number,time:number) {
      const key = this.controls;
      const arrow = this.arrows;
      let x = Number(key.D.isDown || arrow.right.isDown) - Number(key.A.isDown || arrow.left.isDown) + input.direction.x;
      let y = Number(key.S.isDown || arrow.down.isDown) - Number(key.W.isDown || arrow.up.isDown) + input.direction.y;
      const step = Math.min(delta,45)*.32;
      if (x || y) {
        this.route = [];
        this.walkToStation = false;
        const screen = project(this.point);
        const direction = unproject({x:screen.x+x,y:screen.y+y});
        x = direction.x - this.point.x;
        y = direction.y - this.point.y;
      }
      while (this.route.length && distance(this.point,this.route[0]) <= step) this.route.shift();
      const target = this.route[0];
      if (target) { x = target.x-this.point.x; y = target.y-this.point.y; }
      const length = Math.hypot(x,y);
      if (!length) return false;
      const next = {x:this.point.x+x/length*step,y:this.point.y};
      const old = {...this.point};
      if (walkable(next,walls) && (!practice || next.x < 520)) this.point.x = next.x;
      next.x = this.point.x;
      next.y = this.point.y+y/length*step;
      if (walkable(next,walls) && (!practice || next.y < 346)) this.point.y = next.y;
      if (Math.abs(x) > .02) this.facing = Math.sign(x);
      const moved = distance(old,this.point) > .2;
      if (moved && time > this.stepsAt) {
        playSound('step');
        this.stepsAt = time+245;
      }
      return moved;
    }

    private drawGoals(run: Run, time:number) {
      const missing = practice ? -1 : mission.items.findIndex(item => !run.collected.includes(item));
      const indexStation = this.objects.length-1;
      const targetIndex = missing < 0 ? indexStation : missing;
      const goal = missing < 0 ? station : pickupPoints[missing];
      const highlight = practice ? run.tutorial !== 'move' && run.tutorial !== 'ready' : run.status === 'active' && !run.ready;
      const focus = project(goal);
      const pulse = reduce ? 0 : Math.sin(time/220)*3;
      this.overlay.clear();
      if (highlight) {
        this.overlay.fillStyle(0x2b2719,.25).fillEllipse(focus.x,focus.y,51,28);
        this.overlay.lineStyle(2,gold,.96).strokeEllipse(focus.x,focus.y,45+pulse,25+pulse);
        const y = focus.y - (missing < 0 ? 68 : 57) + pulse;
        this.overlay.fillStyle(gold).fillTriangle(focus.x-8,y,focus.x+8,y,focus.x,y+11);
      }
      this.objects.forEach((object,index) => {
        if (index===indexStation) {
          this.names[index].setVisible(index===targetIndex && highlight);
          return;
        }
        const item = mission.items[index];
        const isDecoy = !item;
        const location = isDecoy?decoyPoint:pickupPoints[index];
        const active = !item || !run.collected.includes(item);
        object.clear().setVisible(active);
        this.names[index].setVisible(active && index===targetIndex && highlight);
        if (active) pickupArt(object,location,persona,isDecoy?0x99907b:index===targetIndex?gold:0x9abb94,14+(index===targetIndex?pulse:0));
      });
      if (this.recovery > time) {
        const p = project(this.point,76);
        this.overlay.fillStyle(0xffebaa,.95).fillCircle(p.x-19,p.y,3).fillCircle(p.x+19,p.y-5,3).fillCircle(p.x+3,p.y-13,4);
      }
      if (this.currentQuality==='high' && !reduce) {
        for (let i=0;i<9;i++) this.overlay.fillStyle(0xffeabb,.31).fillRect(238+i*46+(time/310+i*11)%41,89+i*19+(time/580+i*13)%14,2,2);
      }
    }

    update(time:number,delta:number) {
      const state = useSession.getState();
      const run = state.run;
      if (!run) return;
      if (state.quality !== this.currentQuality) this.refreshTerrain(state.quality);
      const ready = this.isControllable(run);
      this.input.keyboard!.enabled = ready;
      const moving = ready && this.move(delta,time);
      const nearStation = distance(this.point,station)<49;
      const nearItem = !practice && mission.items.findIndex((item,index) => !run.collected.includes(item) && distance(this.point,pickupPoints[index])<44);
      const interact = ready && input.interact;
      input.interact = false;
      if (practice && run.tutorial === 'move' && distance(this.point,start)>=44) state.send({type:'tutorial-step',completed:'move'});
      if (practice && run.tutorial === 'navigate' && nearStation) state.send({type:'tutorial-step',completed:'navigate'});
      if (ready && typeof nearItem === 'number' && nearItem>=0 && (interact || distance(this.point,pickupPoints[nearItem])<27)) {
        state.send({type:'collect',id:mission.items[nearItem]});
        this.recovery = time+540;
      }
      if (nearStation && (interact || (this.walkToStation && !this.route.length))) {
        this.walkToStation = false;
        if (practice && run.tutorial==='interact') { state.send({type:'tutorial-step',completed:'interact'}); playSound('interact'); }
        if (!practice && !run.ready && run.collected.length===mission.items.length) { state.send({type:'arrive'}); playSound('interact'); }
      }
      const powered = practice ? run.tutorial==='ready' : run.boosted;
      if (powered!==this.activated) {
        this.activated=powered;
        this.desk.clear();
        stationArt(this.desk,station,persona,powered);
        this.recovery=time+500;
      }
      if (!reduce && this.currentQuality!=='low') {
        const focus=project(this.point);
        this.cameraShift.x+=(Phaser.Math.Clamp((focus.x-480)*.027,-9,9)-this.cameraShift.x)*.065;
        this.cameraShift.y+=(Phaser.Math.Clamp((focus.y-245)*.022,-4,4)-this.cameraShift.y)*.065;
      } else this.cameraShift={x:0,y:0};
      this.cameras.main.setScroll(this.cameraShift.x,this.cameraShift.y);
      const sitting=practice ? run.tutorial==='boost'||run.tutorial==='ready' : run.ready&&run.status!=='complete';
      const pose=run.status==='complete'&&!practice&&!reduce?'win':sitting?'sit':moving?'walk':'idle';
      const renderPoint=sitting?{x:station.x,y:station.y-2}:this.point;
      this.actor.clear().setDepth(project(renderPoint).y);
      character(this.actor,renderPoint,persona,this.facing,reduce?0:Math.sin(time/67)*5,pose,time);
      this.drawGoals(run,time);
      const accessible = nearStation || typeof nearItem==='number'&&nearItem>=0;
      const location = [Math.round(this.point.x),Math.round(this.point.y),accessible].join(',');
      const camera = [this.cameraShift.x.toFixed(2),this.cameraShift.y.toFixed(2)].join(',');
      if (location!==this.shown||camera!==this.frameLocation) {
        this.shown=location;
        this.frameLocation=camera;
        onLocation({point:this.point,near:accessible,camera:this.cameraShift});
      }
      let message = '';
      if (ready && typeof nearItem==='number'&&nearItem>=0) message = 'E · Collect ' + mission.items[nearItem];
      if (ready && nearStation) message = practice ? run.tutorial==='interact'?'E · Use practice workstation':'' :
        run.collected.length===mission.items.length ? 'E · Use ' + label : 'Collect the marked items first';
      if (!practice && mission.decoy && distance(this.point,decoyPoint)<30 && ready) message='Expired asset · leave it here';
      this.guide.setText(message).setVisible(Boolean(message));
    }
  }
  return new Phaser.Game({
    type: Phaser.CANVAS, parent, width, height:viewHeight, scene:VoxelScene,
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    render:{antialias:true,powerPreference:'low-power'},
    audio:{noAudio:true}, input:{keyboard:{capture:[37,38,39,40]},touch:{capture:true}},
    banner:false,
  });
}
