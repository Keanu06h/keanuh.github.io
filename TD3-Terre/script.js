import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const apiKey = 'rc_live_2f251156837a4911b1b7c7d8818dc2af';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.1, 100 );
camera.position.z = 3;

const renderer = new THREE.WebGLRenderer( { antialias: true } );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setAnimationLoop( animate );
document.body.appendChild( renderer.domElement );

const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.3;

scene.add( new THREE.AmbientLight( 0xffffff, 1 ) );
const light = new THREE.DirectionalLight( 0xffffff, 2 );
light.position.set( 5, 3, 5 );
scene.add( light );

const texture = new THREE.TextureLoader().load('./earth.jpg');
texture.colorSpace = THREE.SRGBColorSpace;
texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
const terre = new THREE.Mesh(
  new THREE.SphereGeometry( 1, 64, 64 ),
  new THREE.MeshStandardMaterial( { map: texture } )
);
scene.add( terre );

function latLonToXYZ( lat, lon, r ) {
  const phi = ( 90 - lat ) * Math.PI / 180;
  const theta = ( lon + 180 ) * Math.PI / 180;

  const x = -r * Math.sin( phi ) * Math.cos( theta );
  const y = r * Math.cos( phi );
  const z = r * Math.sin( phi ) * Math.sin( theta );

  return new THREE.Vector3( x, y, z );
}

navigator.geolocation.getCurrentPosition( function( pos ) {
  const lat = pos.coords.latitude;
  const lon = pos.coords.longitude;
  document.getElementById('moi').textContent = lat.toFixed(3) + ', ' + lon.toFixed(3);

  const marqueur = new THREE.Mesh(
    new THREE.SphereGeometry( 0.02 ),
    new THREE.MeshBasicMaterial( { color: 0xff0000 } )
  );
  marqueur.position.copy( latLonToXYZ( lat, lon, 1.01 ) );
  terre.add( marqueur );

  terre.rotation.y = -( lon + 90 ) * Math.PI / 180;
}, function( err ) {
  document.getElementById('moi').textContent = 'pas de position (' + err.message + ')';
});

const drapeaux = [];

fetch( 'https://api.restcountries.com/countries/v5?limit=100&api_key=' + apiKey )
  .then( res => res.json() )
  .then( data => {
    if ( data.errors ) {
      document.getElementById('nbPays').textContent = 'erreur API : ' + data.errors[0].message;
      return;
    }

    const loader = new THREE.TextureLoader();

    data.data.objects.forEach( pays => {
      if ( !pays.codes.alpha_2 ) return;

      const textureDrapeau = loader.load( 'https://flagcdn.com/w160/' + pays.codes.alpha_2.toLowerCase() + '.png' );
      textureDrapeau.colorSpace = THREE.SRGBColorSpace;

      const drapeau = new THREE.Mesh(
        new THREE.PlaneGeometry( 0.06, 0.04 ),
        new THREE.MeshBasicMaterial( { map: textureDrapeau } )
      );

      const pos = latLonToXYZ( pays.coordinates.lat, pays.coordinates.lng, 1.02 );
      drapeau.position.copy( pos );
      drapeau.lookAt( pos.clone().multiplyScalar( 2 ) );
      drapeau.userData = pays;
      terre.add( drapeau );
      drapeaux.push( drapeau );
    });

    document.getElementById('nbPays').textContent = drapeaux.length;
  })
  .catch( err => {
    document.getElementById('nbPays').textContent = 'erreur (' + err.message + ')';
  });

const raycaster = new THREE.Raycaster();
const souris = new THREE.Vector2();

renderer.domElement.addEventListener( 'click', function( e ) {
  souris.x = ( e.clientX / window.innerWidth ) * 2 - 1;
  souris.y = -( e.clientY / window.innerHeight ) * 2 + 1;
  raycaster.setFromCamera( souris, camera );

  const touche = raycaster.intersectObjects( drapeaux )[0];
  if ( !touche ) return;

  const pays = touche.object.userData;
  const nom = pays.names.translations.fra ? pays.names.translations.fra.common : pays.names.common;
  const capitale = pays.capitals[0] ? pays.capitals[0].name : '?';

  document.getElementById('details').innerHTML =
    '<b>' + nom + '</b><br>' +
    'Capitale : ' + capitale + '<br>' +
    'Population : ' + pays.population.toLocaleString('fr-FR') + '<br>' +
    'Superficie : ' + pays.area.kilometers.toLocaleString('fr-FR') + ' km²';
});

function animate() {
  controls.update();
  renderer.render( scene, camera );
}

window.addEventListener( 'resize', function() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize( window.innerWidth, window.innerHeight );
});
