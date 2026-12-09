import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.1, 100 );
camera.position.z = 3;

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setAnimationLoop( animate );
document.body.appendChild( renderer.domElement );

scene.add( new THREE.AmbientLight( 0xffffff, 1 ) );
const light = new THREE.DirectionalLight( 0xffffff, 2 );
light.position.set( 5, 3, 5 );
scene.add( light );

const texture = new THREE.TextureLoader().load('./earth.jpg');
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
  const marqueur = new THREE.Mesh(
    new THREE.SphereGeometry( 0.02 ),
    new THREE.MeshBasicMaterial( { color: 0xff0000 } )
  );
  marqueur.position.copy( latLonToXYZ( pos.coords.latitude, pos.coords.longitude, 1.01 ) );
  terre.add( marqueur );
});

const apiKey = 'rc_live_3c016bda6b3d41239f68bcac382a955a';

fetch( 'https://api.restcountries.com/countries/v5?limit=100&api_key=' + apiKey )
  .then( res => res.json() )
  .then( data => {
    const loader = new THREE.TextureLoader();

    data.data.objects.forEach( pays => {
      if ( !pays.flag.url_png ) return;

      const drapeau = new THREE.Mesh(
        new THREE.PlaneGeometry( 0.06, 0.04 ),
        new THREE.MeshBasicMaterial( { map: loader.load( pays.flag.url_png ), side: THREE.DoubleSide } )
      );

      const pos = latLonToXYZ( pays.coordinates.lat, pays.coordinates.lng, 1.02 );
      drapeau.position.copy( pos );
      drapeau.lookAt( pos.clone().multiplyScalar( 2 ) );
      terre.add( drapeau );
    });
  });

function animate() {
  terre.rotation.y += 0.002;
  renderer.render( scene, camera );
}
