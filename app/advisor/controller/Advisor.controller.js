sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel"],
  function (Controller, JSONModel) {
    "use strict";

    // const SERVICE = "/odata/v4/advisor/"; for github localhosting
    const SERVICE = "data/";
    const CLOUDIFICATION_URL = "https://sap.github.io/abap-atc-cr-cv-s4hc/";

    return Controller.extend("corerx.advisor.controller.Advisor", {
      onInit: async function () {
        this._oFlow = new JSONModel({
          scenarios: [],
          scenarioKey: "",
          blocks: [],
        });
        this.getView().setModel(this._oFlow, "flow");

        const [oScenarios, oOutcomes] = await Promise.all([
          // this._get("Scenarios?$expand=steps($expand=transitions)"), for github localhosting
          this._get("scenarios.json"),
          // this._get("Outcomes"), for github localhosting
          this._get("outcomes.json"),
        ]);
        this._aScenarios = oScenarios.value;
        this._mOutcomes = new Map(oOutcomes.value.map((o) => [o.ID, o]));
        this._oFlow.setProperty(
          "/scenarios",
          this._aScenarios.map((o) => ({ key: o.ID, text: o.title })),
        );
      },
      onNavBack: function () {
        this.getOwnerComponent().getRouter().navTo("landing");
      },
      onScenarioChange: function (oEvent) {
        const sKey = oEvent.getParameter("selectedItem").getKey();
        const oScenario = this._aScenarios.find((o) => o.ID === sKey);
        this._mSteps = new Map(oScenario.steps.map((o) => [o.ID, o]));

        const aTargets = new Set();
        oScenario.steps.forEach((oStep) =>
          oStep.transitions.forEach((t) => aTargets.add(t.nextStep_ID)),
        );
        const oFirst = oScenario.steps
          .filter((oStep) => !aTargets.has(oStep.ID))
          .sort((a, b) => a.sequence - b.sequence)[0];

        this._oFlow.setProperty("/blocks", [this._questionBlock(oFirst)]);
      },

      onAnswerChange: function (oEvent) {
        const sPath = oEvent.getSource().getBindingContext("flow").getPath();
        const iIndex = Number(sPath.split("/").pop());
        const sKey = oEvent.getParameter("selectedItem").getKey();

        const aBlocks = this._oFlow.getProperty("/blocks").slice(0, iIndex + 1);
        aBlocks[iIndex].selectedKey = sKey;

        const oTransition = this._mSteps
          .get(aBlocks[iIndex].stepId)
          .transitions.find((t) => t.ID === sKey);
        aBlocks.push(this._nextBlock(oTransition));
        this._oFlow.setProperty("/blocks", aBlocks);
      },

      _nextBlock: function (oTransition) {
        if (
          oTransition.nextStep_ID &&
          this._mSteps.has(oTransition.nextStep_ID)
        ) {
          return this._questionBlock(this._mSteps.get(oTransition.nextStep_ID));
        }
        const oOutcome = this._mOutcomes.get(oTransition.outcome_ID);
        return {
          type: "result",
          text: oOutcome
            ? oOutcome.title + ": " + oOutcome.guidance
            : "No result defined for this answer.",
          severity: oOutcome ? oOutcome.severity || "Information" : "Error",
          note: oOutcome ? oOutcome.note || "" : "",
        };
      },

      _questionBlock: function (oStep) {
        return {
          type: "question",
          stepId: oStep.ID,
          text: oStep.question,
          link: oStep.question.includes("Cloudification Repository") ? CLOUDIFICATION_URL : "",
          selectedKey: "",
          answers: oStep.transitions.map((t) => ({
            key: t.ID,
            text: t.answer,
          })),
        };
      },

      _get: async function (sPath) {
        const oResponse = await fetch(SERVICE + sPath);
        return oResponse.json();
      },
    });
  },
);
