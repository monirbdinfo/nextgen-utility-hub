import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { initPwa } from './lib/pwa';
import { mountApp } from './ui/app';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element');
initPwa();
mountApp(root);
