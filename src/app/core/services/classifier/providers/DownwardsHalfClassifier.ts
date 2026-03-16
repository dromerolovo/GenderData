import { IClassifierProvider } from './IClassifierProvider';

export class DownwardsHalfClassifier implements IClassifierProvider {
    getIntervals(data: number[], numberOfClasses: number): number[] {
        let intervals : number[] = [];
        let sorted = [...data].sort((a, b) => a - b);
        let max = sorted[sorted.length - 1];

        let maxPrep = max
        for(let i = 0; i < numberOfClasses - 1; i++) {
            let value = maxPrep / Math.pow(2, i);
            intervals.push(value);
        }
        intervals.push(0);
        intervals.reverse();
        return intervals;
    }
}