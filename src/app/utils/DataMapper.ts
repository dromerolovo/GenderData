import { color } from "d3";
import { DataTopic } from "../services/state/map-state/map-state";

export const dataTopicMapping = {
  'human-trafficking': 'HumanTraffickingData',
}

export class DataMapper {
    static getValuesForExtrusion(value : number, topic: DataTopic, filter: any) : any {
        const output = {
            valuesForExtrusion : 0,
            colorForExtrusion: 0xffffff
        }
        switch(topic) {
            case "human-trafficking":
                if(filter == 'incidences') {
                    output.valuesForExtrusion = HumanTraffickingDataMapper.getHeightForExtrusionIncidences(value);
                    output.colorForExtrusion = HumanTraffickingDataMapper.getColorForExtrusionIncidences(value);
                }

                if(filter == 'incidencesNormalized') {
                    output.valuesForExtrusion = HumanTraffickingDataMapper.getHeightForExtrusionIncidencesNormalized(value);
                    output.colorForExtrusion = HumanTraffickingDataMapper.getColorForExtrusionIncidencesNormalized(value);
                }

                return output;
        }
    }
}

class HumanTraffickingDataMapper {

    static getHeightForExtrusionIncidences(value: number) : number {
        const scale = 15;
        if (value >= 1000) return scale * 1.0;
        if (value >= 500) return scale * 0.85;
        if (value >= 200) return scale * 0.7;
        if (value >= 100) return scale * 0.55;
        if (value >= 50) return scale * 0.4;
        if (value >= 20) return scale * 0.25;
        if (value >= 10) return scale * 0.15;
        return scale * 0.05;
    }

    static getColorForExtrusionIncidences(value: number) : number {
        if (value >= 1000) return 0xb10026;
        if (value >= 500) return 0xe31a1c;
        if (value >= 200) return 0xfc4e2a;
        if (value >= 100) return 0xfd8d3c;
        if (value >= 50) return 0xfeb24c;
        if (value >= 20) return 0xfed976;
        if (value >= 10) return 0xffeda0;
        return 0xffffcc;
    }

    static getHeightForExtrusionIncidencesNormalized(value: number): number {
        const scale = 15;
        if (value >= 0.0001) return scale * 1.0;
        if (value >= 0.00005) return scale * 0.85;
        if (value >= 0.00002) return scale * 0.7;
        if (value >= 0.00001) return scale * 0.55;
        if (value >= 0.000005) return scale * 0.4;
        if (value >= 0.000002) return scale * 0.25;
        if (value >= 0.000001) return scale * 0.15;
        return scale * 0.05;
    }

    static getColorForExtrusionIncidencesNormalized(value: number): number {
        if (value >= 0.0001) return 0xb10026;
        if (value >= 0.00005) return 0xe31a1c;
        if (value >= 0.00002) return 0xfc4e2a;
        if (value >= 0.00001) return 0xfd8d3c;
        if (value >= 0.000005) return 0xfeb24c;
        if (value >= 0.000002) return 0xfed976;
        if (value >= 0.000001) return 0xffeda0;
        return 0xffffcc;
    }
}