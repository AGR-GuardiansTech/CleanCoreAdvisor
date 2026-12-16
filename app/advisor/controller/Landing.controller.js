sap.ui.define(["sap/ui/core/mvc/Controller"], function (Controller) {
  "use strict";

  return Controller.extend("corerx.advisor.controller.Landing", {
    onAdvisorPress: function () {
      this.getOwnerComponent().getRouter().navTo("advisor");
    },
  });
});