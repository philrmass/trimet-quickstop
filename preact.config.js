import fs from 'fs';
import path from 'path';

// preact-cli runs from the project root
const ROUTE_STOPS_PATH = path.resolve('src/assets/routeStops.json');

// Dev-only endpoint: the app POSTs updated stops here to save them in the repo
function updateStopsMiddleware(req, res) {
  let body = '';

  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', () => {
    try {
      const data = JSON.parse(body);

      const routes = data && data.resultSet && data.resultSet.route;

      if (!Array.isArray(routes) || routes.length === 0) {
        throw new Error('No route data');
      }

      fs.writeFileSync(ROUTE_STOPS_PATH, `${JSON.stringify(data, null, 2)}\n`);
      console.log(`Saved ${ROUTE_STOPS_PATH}`);
      res.statusCode = 200;
      res.end('ok');
    } catch (e) {
      console.error('update-stops error', e);
      res.statusCode = 400;
      res.end(String(e));
    }
  });
}

export default (config, env, helpers) => {
  const isDev = Boolean(process.env.DEV);
  config.output.publicPath = isDev ? '' : '/trimet-quickstop/';
  console.log(`Using ${isDev ? 'dev' : 'prod'} publicPath='${config.output.publicPath}'`);

  // use the public path in your app as 'process.env.PUBLIC_PATH'
  config.plugins.push(
    new helpers.webpack.DefinePlugin({
      'process.env.PUBLIC_PATH': JSON.stringify(config.output.publicPath || '/'),
      'process.env.IS_DEV': JSON.stringify(isDev),
    }),
  );

  if (isDev && config.devServer) {
    config.devServer.setupMiddlewares = (middlewares, devServer) => {
      devServer.app.post('/__update-stops', updateStopsMiddleware);
      return middlewares;
    };
  }
};
