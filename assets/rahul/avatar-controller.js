/* Vanilla JS controller for avatar-rig.svg. Angles in degrees; blink 0..1. */
class AvatarRig {
  constructor(svg) {
    this.svg=svg; this.parts={};
    for(const id of ['neutral-art','articulated-body','left-forearm','right-forearm','left-eyelid','right-eyelid','mouth','viseme-AA','viseme-E','viseme-O','viseme-U','viseme-M','viseme-F']) this.parts[id]=svg.querySelector('#'+id);
    this.angles=[0,0]; this.viseme='REST'; this.blinkValue=0;
  }
  setArms(left=0,right=0) {
    left=Math.max(-14,Math.min(5,Number(left)||0)); right=Math.max(-5,Math.min(14,Number(right)||0));
    const moving=Math.abs(left)+Math.abs(right)>.05;
    // A continuous local warp preserves the hoodie and avoids cutout seams.
    // Hidden clip groups remain available to editors for manual layer-based animation.
    if(moving!==this.moving){this.parts['neutral-art'].setAttribute('filter',moving?'url(#gesture-warp)':'none');this.moving=moving;}
    if(Math.abs(left-this.angles[0])+Math.abs(right-this.angles[1])>.08){
      const l=-left/50, r=right/50;
      this.svg.querySelector('#gesture-matrix').setAttribute('values',`${(-l*.12).toFixed(4)} ${(r*.12).toFixed(4)} 0 0 .5 ${l.toFixed(4)} ${r.toFixed(4)} 0 0 .5 0 0 0 0 .5 0 0 0 0 1`);
      this.parts['left-forearm'].setAttribute('transform',`rotate(${left.toFixed(2)} 151 519)`);
      this.parts['right-forearm'].setAttribute('transform',`rotate(${right.toFixed(2)} 477 519)`);
      this.angles=[left,right];
    }
  }
  setBlink(amount=0){amount=Math.max(0,Math.min(1,Number(amount)||0)); if(Math.abs(amount-this.blinkValue)<.01)return; this.blinkValue=amount;
    for(const id of ['left-eyelid','right-eyelid']){const lid=this.parts[id];lid.setAttribute('visibility',amount>.015?'visible':'hidden');lid.setAttribute('transform',`translate(0 ${(-88*(1-amount)).toFixed(2)})`);}
  }
  setMouth(name='REST'){if(!['REST','AA','E','O','U','M','F'].includes(name))name='REST'; if(name===this.viseme)return;this.viseme=name;this.parts.mouth.setAttribute('display',name==='REST'?'none':'inline');for(const n of ['AA','E','O','U','M','F'])this.parts['viseme-'+n].setAttribute('display',n===name?'inline':'none');}
  reset(){this.setArms(0,0);this.setBlink(0);this.setMouth('REST');}
}
window.AvatarRig=AvatarRig;
