import { IClassifierProvider } from "./IClassifierProvider";

export class Log10Classifer implements IClassifierProvider {
    getIntervals(data: number[], numberOfClasses: number): number[] {
        const nonZeroValues = data.filter(v => v > 0);

        const logValues = nonZeroValues.map(v => Math.log10(v));
        
        const logMax = Math.max(...logValues);
        const logMin = Math.min(...logValues);
        
        const diff = logMax - logMin;
        const segmentSize = diff / numberOfClasses;
        
        const intervals: number[] = [];
        
        if (data.some(v => v === 0)) {
            intervals.push(0);
        }

        for (let i = 1; i <= numberOfClasses; i++) {
            const logValue = logMin + (segmentSize * i);
            intervals.push(Math.pow(10, logValue));
        }
        
        return intervals;
    }
}