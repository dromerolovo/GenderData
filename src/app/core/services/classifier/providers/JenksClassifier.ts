import { IClassifierProvider } from './IClassifierProvider';

export class JenksClassifier implements IClassifierProvider {
    getIntervals(data: number[], numberOfClasses: number): number[] {
        let n  = data.length;
        let k = numberOfClasses;

        data.sort((a, b) => a - b);

        let variance : number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
        let limits : number[][] = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));

        for (let i = 1; i <= n; i++)
        {
            variance[1][i] = this.variance(data, 0, i);
            limits[1][i] = 1;
        }

        for (let j = 2; j <= k; j++) {

            for (let i = 1; i <= n; i++) {
                variance[j][i] = Infinity;

                for (let m = 1; m < i; m++) {
                    let cost = this.variance(data, m, i - m) + variance[j - 1][m];
                    if (cost < variance[j][i]) {
                        variance[j][i] = cost;
                        limits[j][i] = m + 1;
                    }
                }
            }
        }

        return this.getClusterBreakpoints(limits, k, n, data);
    }

    variance(data: number[], start: number, length: number): number {
        if(length === 0) return Infinity;
        let sum = 0;
        let sumSq = 0;

        for (let i = start; i < start + length; i++) {
            sum += data[i];
            sumSq += data[i] * data[i];
        }

        return sumSq - (sum * sum) / length;
    }

    getClusterBreakpoints(
        limits: number[][],
        k: number,
        n: number,
        data: number[]
    ): number[] {
        const breakpoints: number[] = [];
        
        let currentK = k;
        let currentN = n;
        
        while (currentK >= 1) {
            breakpoints.unshift(data[limits[currentK][currentN] - 1]);
            currentN = limits[currentK][currentN] - 1;
            currentK--;
        }
        
        return breakpoints;
    }
}