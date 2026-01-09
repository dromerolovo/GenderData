import { DataTopic } from "../services/state/map-state/map-state";

export const dataTopicMapping = {
  'human-trafficking': 'HumanTraffickingData',
}

export class DataMapper {
    static getValuesForExtrusion(json : any, topic: DataTopic, filter: any) : number {
        switch(topic) {
            case "human-trafficking":
                return json[topic.toString()][filter.toString()];
        }
    }
}