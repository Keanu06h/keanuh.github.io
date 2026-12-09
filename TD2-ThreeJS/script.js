import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color( 0x222222 );
scene.fog = new THREE.Fog( 0x222222, 4, 15 );

const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setAnimationLoop( animate );
document.body.appendChild( renderer.domElement );

const light = new THREE.AmbientLight( 0xffffff, 1 );
scene.add( light );

const light2 = new THREE.DirectionalLight( 0xffffff, 2 );
light2.position.set( 3, 5, 4 );
scene.add( light2 );

const axesHelper = new THREE.AxesHelper( 5 );
scene.add( axesHelper );

const geometry = new THREE.BoxGeometry( 1, 1, 1 );
const loader = new THREE.TextureLoader();
const texture = loader.load('./texture-k.jpg');
const material = new THREE.MeshBasicMaterial( { map: texture } );
const cube = new THREE.Mesh( geometry, material );
cube.position.x = -1.5;
scene.add( cube );

camera.position.z = 5;

let tortue;
const loader3D = new GLTFLoader();

loader3D.load('./sea-turtle-base.glb', function(gltf) {

    tortue = gltf.scene;
    tortue.position.x = 2;
    scene.add(tortue);

});

const pluieGeo = new THREE.BufferGeometry();
const points = [];
for ( let i = 0; i < 3000; i++ ) {
  points.push( Math.random() * 20 - 10 );
}
pluieGeo.setAttribute( 'position', new THREE.Float32BufferAttribute( points, 3 ) );
const pluie = new THREE.Points( pluieGeo, new THREE.PointsMaterial( { color: 0xaaaaff, size: 0.05 } ) );
scene.add( pluie );

let beta = 0;
let gamma = 0;

window.addEventListener( 'deviceorientation', function( e ) {
  beta = e.beta * Math.PI / 180;
  gamma = e.gamma * Math.PI / 180;
});

function animate( time ) {

  cube.rotation.x = time / 2000 + beta;
  cube.rotation.y = time / 1000 + gamma;

  if ( tortue ) {
    tortue.rotation.x = beta;
    tortue.rotation.y = gamma;
  }

  pluie.position.y -= 0.03;
  if ( pluie.position.y < -5 ) pluie.position.y = 5;

  renderer.render( scene, camera );

}
