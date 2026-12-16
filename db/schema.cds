namespace corerx;

using {cuid, managed} from '@sap/cds/common';

entity Scenarios : cuid, managed {
    title       : String(100);
    description : String(1000);
    steps       : Composition of many Steps
                      on steps.scenario = $self;
}

entity Outcomes : cuid, managed {
    code     : String(20);
    title    : String(100);
    guidance : String(2000);
    severity : String(20);
    note     : String(1000);
}

entity Steps : cuid, managed {
    scenario    : Association to Scenarios;
    sequence    : Integer;
    question    : String(500);
    transitions : Composition of many Transitions
                      on transitions.step = $self;
}

entity Transitions : cuid, managed {
    step     : Association to Steps;
    answer   : String(200);
    nextStep : Association to Steps;
    outcome  : Association to Outcomes;
}
