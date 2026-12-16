using {corerx as db} from '../db/schema';

service AdvisorService {
    entity Scenarios as projection on db.Scenarios;
    entity Outcomes as projection on db.Outcomes;
    entity Steps as projection on db.Steps;
    entity Transitions as projection on db.Transitions;
}
