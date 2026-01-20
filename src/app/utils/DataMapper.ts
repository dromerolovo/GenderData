import { color } from "d3";
import { DataTopic } from "../services/state/map-state/map-state";

export const dataTopicMapping = {
  'human-trafficking': 'humanTraffickingData',
}

//@TODO: Get the leyend or build the leyend from the DataMapper
export class DataMapper {
    static getValuesForExtrusion(value : number, topic: DataTopic, filter: any) : any {
        const output = {
            heightForExtrusion : 0,
            colorForExtrusion: 0xffffff
        }
        switch(topic) {
            case "human-trafficking":
                if(filter == 'incidences') {
                    output.heightForExtrusion = HumanTraffickingDataMapper.getHeightForExtrusionIncidences(value);
                    output.colorForExtrusion = HumanTraffickingDataMapper.getColorForExtrusionIncidences(value);
                }

                if(filter == 'perThousand') {
                    output.heightForExtrusion = HumanTraffickingDataMapper.getHeightForExtrusionPerThousand(value);
                    output.colorForExtrusion = HumanTraffickingDataMapper.getColorForExtrusionPerThousand(value);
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

    static getHeightForExtrusionPerThousand(value: number): number {
        const scale = 15;
        
        if (value === 0) return scale * 0.05;
        
        const logValue = Math.log10(value);
        
        if (logValue > 0.144030547949248 - 0.000001) return scale * 1.0;
        if (logValue > -0.321396583857333) return scale * 0.9;
        if (logValue > -0.786823715663914) return scale * 0.75;
        if (logValue > -1.2522508474705) return scale * 0.6;
        if (logValue > -1.71767797927708) return scale * 0.45;
        if (logValue > -2.18310511108366) return scale * 0.3;
        if (logValue > -2.64853224289024) return scale * 0.15;
        return scale * 0.10;
    }

    static getColorForExtrusionPerThousand(value: number): number {
        if (value === 0) return 0xffffcc;
        
        const logValue = Math.log10(value);
        
        if (logValue > 0.144030547949248 - 0.000001) return 0xb10026;
        if (logValue > -0.321396583857333) return 0xe31a1c;
        if (logValue > -0.786823715663914) return 0xfc4e2a;
        if (logValue > -1.2522508474705) return 0xfd8d3c;
        if (logValue > -1.71767797927708) return 0xfeb24c;
        if (logValue > -2.18310511108366) return 0xfed976;
        if (logValue > -2.64853224289024) return 0xffeda0;
        return 0xfff6b6;
    }
}