export const environment = {
  name: "production",
  production: true,
  pathRequest: {
    sso: "${environment.prod.environment.pathRequest.apiURL}",
    apiUrlEstagiario: "${environment.prod.environment.pathRequest.apiURLEstagiario}",
    frontendUrl: "${environment.prod.environment.pathRequest.frontendURL}"
  },
};
