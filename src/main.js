import { createApp } from 'vue'
import '@fontsource-variable/exo-2'
import './style.css'
import './lib/smoothScroll'
import App from './App.vue'
import router from './router'

createApp(App).use(router).mount('#app')
