import {PersonSpec} from './Person';
import {PAL} from '../style';

// Uplifted people derived from the Person base. Generic roles, no real likeness, no logos.
export const PEOPLE: Record<string, PersonSpec> = {
  base: {build: 'adult', hair: 'short', outfit: 'shirt', top: PAL.blue, bottom: '#3c4250'},
  pilot: {build: 'adult', hair: 'side', hairColor: PAL.hair.grey, facial: 'mustache', facialColor: PAL.hair.white, hat: 'pilotCap', hatColor: '#1f2f55', outfit: 'uniform', top: '#22345e', bottom: '#22345e', stripes: true, shoes: '#2b2b30', tie: true},
  copilot: {build: 'adult', hair: 'short', hairColor: PAL.hair.brown, hat: 'pilotCap', hatColor: '#1f2f55', outfit: 'uniform', top: '#22345e', bottom: '#22345e', stripes: true, shoes: '#2b2b30', skin: PAL.skin[2]},
  attendant: {build: 'adult', hair: 'bun', hairColor: PAL.hair.black, outfit: 'jacket', top: '#b4373a', bottom: '#2b2f3a', scarf: '#f4c430', skin: PAL.skin[1]},
  miner: {build: 'adult', hair: 'short', hairColor: PAL.hair.black, hat: 'hardhat', hatColor: PAL.yellow, outfit: 'overalls', top: PAL.orange, bottom: PAL.orange, stripes: true, shoes: '#4a3424', dirt: 0.8, skin: PAL.skin[3]},
  rescuer: {build: 'adult', hair: 'short', hat: 'hardhat', hatColor: '#f7f4ee', outfit: 'overalls', top: '#d9443a', bottom: '#d9443a', stripes: true, shoes: '#2b2b30', skin: PAL.skin[2]},
  scientist: {build: 'elder', hair: 'bald', hairColor: PAL.hair.grey, glasses: true, outfit: 'labcoat', top: '#7fa7c9', tie: true, accent: PAL.red, bottom: '#4a4f5c', skin: PAL.skin[0]},
  doctor1800: {build: 'adult', hair: 'side', hairColor: PAL.hair.brown, facial: 'beard', outfit: 'coat', top: '#2f3542', bottom: '#2f3542', scarf: '#f7f4ee', shoes: '#2b2b30'},
  astronaut: {build: 'adult', hair: 'short', hat: 'spaceHelmet', outfit: 'spacesuit', top: '#f1f2f4', bottom: '#eef0f2'},
  sailor: {build: 'adult', hair: 'short', hairColor: PAL.hair.white, facial: 'beard', facialColor: PAL.hair.white, hat: 'captainCap', hatColor: '#1f2f55', outfit: 'coat', top: '#1f2f55', bottom: '#1f2f55', shoes: '#2b2b30'},
  explorer: {build: 'adult', hair: 'short', facial: 'beard', facialColor: PAL.hair.brown, hat: 'beanie', hatColor: '#8a4b3a', outfit: 'parka', top: '#c49a5a', bottom: '#5a4a3a', scarf: '#6d8fb3'},
  diver: {build: 'adult', hair: 'short', hat: 'diveMask', outfit: 'wetsuit', accent: '#f2c230', skin: PAL.skin[2]},
  soldier: {build: 'adult', hair: 'short', hairColor: PAL.hair.black, hat: 'fieldCap', hatColor: '#6b6a45', outfit: 'jacket', top: '#77754d', bottom: '#5f5d3d', belt: '#4a3a2a', skin: PAL.skin[1]},
  kidGirl: {build: 'kid', hair: 'pigtails', hairColor: PAL.hair.brown, outfit: 'dress', top: '#5aa9d6', bottom: '#5aa9d6', shoes: '#d9443a', skin: PAL.skin[0]},
  kidBoy: {build: 'kid', hair: 'short', hairColor: PAL.hair.black, outfit: 'tshirt', top: '#e8553f', bottom: '#2f4f8a', shoes: '#3b3f4a', skin: PAL.skin[2]},
  teen: {build: 'teen', hair: 'curly', hairColor: PAL.hair.black, outfit: 'tshirt', top: '#3f8f8a', bottom: '#2f4f8a', skin: PAL.skin[3]},
  elderWoman: {build: 'elder', hair: 'bun', hairColor: PAL.hair.grey, glasses: true, outfit: 'sweater', top: '#a05a6a', bottom: '#4a4f5c', skin: PAL.skin[0]},
  telegraphist: {build: 'adult', hair: 'side', hairColor: PAL.hair.chestnut, facial: 'mustache', outfit: 'shirt', top: '#e9e2cf', bottom: '#3a3a42', tie: true, accent: '#3a3a42', belt: '#4a3a2a'},
  cook: {build: 'adult', hair: 'short', hairColor: PAL.hair.black, outfit: 'tshirt', top: '#efe6cf', bottom: '#3d5a80', skin: PAL.skin[4]},
  farmer: {build: 'adult', hair: 'short', hairColor: PAL.hair.black, hat: 'sunhat', hatColor: '#e3c97f', outfit: 'tshirt', top: '#3f8f8a', bottom: '#5a4a3a', skin: PAL.skin[3]},
};
