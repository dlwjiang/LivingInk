// The original studio and Yubai entry points remain synchronous and DOM-free on import.
import * as math from './core/math.js';
import { LivingInk, specs } from './core/registry.js';
import { mount } from './core/player.js';
LivingInk.mount=mount;
export { LivingInk };
export { Paper } from './core/paper-brush.js';
export { Field } from './core/field.js';
export { MeshRig } from './core/mesh-rig.js';
import { Habitat } from './habitats/habitat.js';
import { PRESETS, createPreset } from './habitats/presets.js';
export const Habitats={Habitat,PRESETS,createPreset};
export { Atmosphere } from './habitats/atmosphere.js';

const { pose, bind, deform, deformSafe, mesh, update, paint }=LivingInk;
export const Rig={...math,specs,pose,bind,deform,deformSafe,mesh,update};
export const Creatures={paint};
