import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
/*import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";*/
import { GROUND_LEVEL } from "./globals.js";



var renderer, scene, camera, light, controls;


// [Coach Yoga Live] favicon et balise viewport supprimés : la page hôte les gère.



var clock = new THREE.Clock();



function systemAnimate() {

	if ( controls ) controls.update();

	if ( stage.animationLoop ) stage.animationLoop( clock.getElapsedTime() );

	renderer.render( scene, camera );

}



// initialize Three.js elements that are created by default
function initStage( ) {

	// [Coach Yoga Live] rendu hors écran : pas de canevas plein écran ni de boucle d'animation propre.
	// La page hôte appelle renderer.render() puis recopie l'image dans ses propres canevas.
	renderer = new THREE.WebGLRenderer( { antialias: true, alpha: true, preserveDrawingBuffer: true } );
	renderer.setSize( 480, 360, false );
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	scene = new THREE.Scene();
	scene.background = null;

	camera = new THREE.PerspectiveCamera( 30, 480 / 360, 0.1, 2000 );
	camera.position.set( 0, 0, 5 );

	light = new THREE.DirectionalLight( 'white', 2.6 );
	light.position.set( 1, 2, 1.5 ).setLength( 15 );
	scene.add( light, new THREE.AmbientLight( 'white', 0.75 ) );

	return {
		renderer: renderer,
		scene: scene,
		camera: camera,
		light: light,
		animationLoop: null,
	};

}


// the stage is already created, just add ground, shadows, etc
function createStage( animationLoop ) {

	// turn on shadows
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;

	// add shadows to light
	light.shadow.mapSize.width = Math.min( 4 * 1024, renderer.capabilities.maxTextureSize / 2 );
	light.shadow.mapSize.height = light.shadow.mapSize.width;
	light.shadow.camera.near = 13;
	light.shadow.camera.far = 18.5;
	light.shadow.camera.left = -5;
	light.shadow.camera.right = 5;
	light.shadow.camera.top = 5;
	light.shadow.camera.bottom = -5;
	light.shadow.normalBias = 0.005;
	light.autoUpdate = false;
	light.castShadow = true;

	//scene.add( new THREE.CameraHelper(light.shadow.camera));


	// add ground
	var canvas = document.createElement( 'CANVAS' );
	canvas.width = 512;
	canvas.height = 512;

	var context = canvas.getContext( '2d' );
	context.fillStyle = 'white';
	context.filter = 'blur(40px)';
	context.beginPath();
	context.arc( 256, 256, 150, 0, 2*Math.PI );
	context.fill();

	var ground = new THREE.Mesh(
		new THREE.CircleGeometry( 50 ),
		new THREE.MeshLambertMaterial(
			{
				color: 'antiquewhite',
				transparent: true,
				map: new THREE.CanvasTexture( canvas )
			} )
	);
	ground.receiveShadow = true;
	ground.position.y = GROUND_LEVEL;
	ground.rotation.x = -Math.PI / 2;
	ground.renderOrder = -1;
	scene.add( ground );

	// add conntrols
	controls = new OrbitControls( camera, renderer.domElement );
	controls.enableDamping = true;

	stage.animationLoop = animationLoop;

	// add new properties to the stage
	stage.ground = ground;
	stage.controls = controls;

	/*
	const loader = new GLTFLoader();
	loader.load( 'https://threejs.org/examples/models/gltf/Soldier.glb', function ( gltf ) {

		const model = gltf.scene;

var		rightArm = model.getObjectByName( 'mixamorigRightArm' );
console.log(model)
		scene.add( model );

	} );
*/

} // createScene



var stage = initStage( );



function getStage( ) {

	return stage;

}



export { renderer, scene, camera, light, controls, createStage, getStage, systemAnimate, clock };
