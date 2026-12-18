export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  scheduled(controller) {
    console.log("Cron trigger fired", controller.cron, controller.scheduledTime);
  },
};
