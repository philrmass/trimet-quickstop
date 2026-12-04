function pick(obj, keys) {
  return Object.fromEntries(keys.map((key) => [key, obj[key]]));
}

// Keep only the keys the app uses, and stamp the update time
export function trimRouteStops(data) {
  const routes = data?.resultSet?.route ?? [];

  return {
    updatedAt: new Date().toISOString(),
    resultSet: {
      route: routes.map((route) => ({
        ...pick(route, ['id', 'desc']),
        dir: (route.dir ?? []).map((dir) => ({
          ...pick(dir, ['dir', 'desc']),
          stop: (dir.stop ?? []).map((stop) => pick(stop, ['locid', 'desc'])),
        })),
      })),
    },
  };
}

export function isSameRoutes(a, b) {
  return JSON.stringify(a?.resultSet) === JSON.stringify(b?.resultSet);
}

function getUpdatedTime(routeStops) {
  const time = Date.parse(routeStops?.updatedAt);

  return Number.isNaN(time) ? 0 : time;
}

export function pickNewest(a, b) {
  return getUpdatedTime(b) > getUpdatedTime(a) ? b : a;
}

export function formatUpdatedAt(routeStops) {
  const time = getUpdatedTime(routeStops);

  if (!time) {
    return null;
  }

  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return new Date(time).toLocaleDateString('en-US', options);
}

// Find a saved stop's menu position by stop id, preferring its saved route and direction
export function findStopIndices(routeStops, stop) {
  const routes = routeStops?.resultSet?.route ?? [];
  let best = { routeIndex: 0, directionIndex: 0, stopIndex: 0 };
  let bestScore = -1;

  if (stop?.stopId == null) {
    return best;
  }

  routes.forEach((route, routeIndex) => {
    (route.dir ?? []).forEach((dir, directionIndex) => {
      const index = (dir.stop ?? []).findIndex((s) => s.locid === stop.stopId);

      if (index >= 0) {
        const score = (route.desc === stop.routeName ? 2 : 0)
          + (dir.desc === stop.directionName ? 1 : 0);

        if (score > bestScore) {
          bestScore = score;
          // the menu's stop list starts with a "Please Select a Stop" entry
          best = { routeIndex, directionIndex, stopIndex: index + 1 };
        }
      }
    });
  });

  return best;
}

export function getRouteNames(routeStops) {
  const routes = routeStops?.resultSet?.route ?? [];

  return routes.reduce((all, route) => [...all, route.desc], []);
}

export function getDirectionNames(routeStops, routeIndex) {
  const routes = routeStops?.resultSet?.route ?? [];
  const directions = routes[routeIndex]?.dir ?? [];

  return directions.reduce((all, direction) => [...all, direction.desc], []);
}

export function getStops(routeStops, routeIndex, directionIndex) {
  const routes = routeStops?.resultSet?.route ?? [];
  const directions = routes[routeIndex]?.dir ?? [];
  const stops = directions[directionIndex]?.stop ?? [];
  const noneSelected = { name: 'Please Select a Stop', id: null };

  return stops.reduce((all, stop) =>
    [...all, { name: stop.desc, id: stop.locid }],
  [noneSelected]);
}
