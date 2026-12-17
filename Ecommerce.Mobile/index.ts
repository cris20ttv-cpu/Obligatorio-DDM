// Punto de entrada de Expo: registra el componente raíz de la aplicación.

import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
// Registra App como componente principal de Expo.
registerRootComponent(App);
