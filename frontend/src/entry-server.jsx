import {renderToString} from 'react-dom/server';
import App from './App.jsx';
export {metadata,routes} from './App.jsx';
export const render=path=>renderToString(<App path={path}/>);
