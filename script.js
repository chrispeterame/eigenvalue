document.addEventListener('DOMContentLoaded', function() {
    // 全局变量
    let matrixOrder = 2;
    let currentMatrix = [];
    
    // 复数运算辅助函数
    function isComplex(val) {
        return typeof val === 'object';
    }
    
    function toComplex(val) {
        if (isComplex(val)) {
            return val;
        }
        return { real: val, imaginary: 0 };
    }
    
    function complexAdd(a, b) {
        a = toComplex(a);
        b = toComplex(b);
        return {
            real: a.real + b.real,
            imaginary: a.imaginary + b.imaginary
        };
    }
    
    function complexSubtract(a, b) {
        a = toComplex(a);
        b = toComplex(b);
        return {
            real: a.real - b.real,
            imaginary: a.imaginary - b.imaginary
        };
    }
    
    function complexMultiply(a, b) {
        a = toComplex(a);
        b = toComplex(b);
        return {
            real: a.real * b.real - a.imaginary * b.imaginary,
            imaginary: a.real * b.imaginary + a.imaginary * b.real
        };
    }
    
    function complexDivide(a, b) {
        a = toComplex(a);
        b = toComplex(b);
        const denominator = b.real * b.real + b.imaginary * b.imaginary;
        if (Math.abs(denominator) < 1e-10) {
            return { real: 0, imaginary: 0 };
        }
        return {
            real: (a.real * b.real + a.imaginary * b.imaginary) / denominator,
            imaginary: (a.imaginary * b.real - a.real * b.imaginary) / denominator
        };
    }
    
    function complexAbs(a) {
        a = toComplex(a);
        return Math.sqrt(a.real * a.real + a.imaginary * a.imaginary);
    }
    
    function complexConj(a) {
        a = toComplex(a);
        return {
            real: a.real,
            imaginary: -a.imaginary
        };
    }
    
    function complexIsZero(a) {
        return complexAbs(a) < 1e-10;
    }
    
    function complexIsEqual(a, b) {
        return complexAbs(complexSubtract(a, b)) < 1e-10;
    }
    
    function complexToString(a) {
        if (!isComplex(a)) {
            return a.toFixed(6);
        }
        
        if (complexIsZero(a)) {
            return '0.000000';
        }
        
        const real = a.real;
        const imag = a.imaginary;
        
        if (Math.abs(real) < 1e-10) {
            if (Math.abs(imag - 1) < 1e-10) {
                return 'i';
            } else if (Math.abs(imag + 1) < 1e-10) {
                return '-i';
            } else {
                return `${imag >= 0 ? '' : '-'}${Math.abs(imag).toFixed(6)}i`;
            }
        }
        
        const realStr = real.toFixed(6);
        
        if (Math.abs(imag) < 1e-10) {
            return realStr;
        }
        
        const imagAbs = Math.abs(imag).toFixed(6);
        const imagSign = imag >= 0 ? '+' : '-';
        
        if (Math.abs(Math.abs(imag) - 1) < 1e-10) {
            return `${realStr} ${imagSign} i`;
        }
        
        return `${realStr} ${imagSign} ${imagAbs}i`;
    }
    
    // DOM元素
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');
    const matrixOrderSelect = document.getElementById('matrix-order');
    const confirmOrderBtn = document.getElementById('confirm-order');
    const matrixContainer = document.getElementById('matrix-container');
    const backToStep1Btn = document.getElementById('back-to-step1');
    const calculateEigenvaluesBtn = document.getElementById('calculate-eigenvalues');
    const resultContainer = document.getElementById('result-container');
    const backToStep2Btn = document.getElementById('back-to-step2');
    const calculateNewBtn = document.getElementById('calculate-new');
    
    // 事件监听器
    confirmOrderBtn.addEventListener('click', confirmOrder);
    backToStep1Btn.addEventListener('click', goToStep1);
    calculateEigenvaluesBtn.addEventListener('click', calculateAndShowEigenvalues);
    backToStep2Btn.addEventListener('click', goToStep2);
    calculateNewBtn.addEventListener('click', resetCalculator);
    
    // 确认阶数并生成矩阵输入框
    function confirmOrder() {
        matrixOrder = parseInt(matrixOrderSelect.value);
        generateMatrixInputs();
        showStep(2);
    }
    
    // 生成矩阵输入框
    function generateMatrixInputs() {
        matrixContainer.innerHTML = '';
        
        const matrixDiv = document.createElement('div');
        matrixDiv.className = 'matrix';
        matrixDiv.style.gridTemplateColumns = `repeat(${matrixOrder}, 1fr)`;
        
        for (let i = 0; i < matrixOrder; i++) {
            for (let j = 0; j < matrixOrder; j++) {
                const input = document.createElement('input');
                input.type = 'number';
                input.step = 'any';
                input.placeholder = `a${i+1}${j+1}`;
                input.dataset.row = i;
                input.dataset.col = j;
                input.value = i === j ? '1' : '0'; // 默认单位矩阵
                matrixDiv.appendChild(input);
            }
        }
        
        matrixContainer.appendChild(matrixDiv);
    }
    
    function isEigenvalueValid(eigenvalue) {
        if (eigenvalue === null || eigenvalue === undefined) {
            return false;
        }
        if (typeof eigenvalue === 'number') {
            return !isNaN(eigenvalue) && isFinite(eigenvalue);
        }
        if (isComplex(eigenvalue)) {
            return !isNaN(eigenvalue.real) && !isNaN(eigenvalue.imaginary) &&
                   isFinite(eigenvalue.real) && isFinite(eigenvalue.imaginary);
        }
        return false;
    }
    
    function eigenvaluesEqual(lambda1, lambda2) {
        if (isComplex(lambda1) || isComplex(lambda2)) {
            return complexIsEqual(lambda1, lambda2);
        }
        return Math.abs(lambda1 - lambda2) < 1e-8;
    }
    
    function findEigenvalueGroup(eigenvalue, groups) {
        for (let i = 0; i < groups.length; i++) {
            if (eigenvaluesEqual(groups[i].eigenvalue, eigenvalue)) {
                return i;
            }
        }
        return -1;
    }
    
    function removeDuplicateVectors(vectors) {
        if (!vectors || vectors.length === 0) {
            return [];
        }
        
        const uniqueVectors = [];
        
        for (const vec of vectors) {
            let isDuplicate = false;
            
            for (const existingVec of uniqueVectors) {
                let allSame = true;
                for (let i = 0; i < vec.length; i++) {
                    if (!complexIsEqual(vec[i], existingVec[i])) {
                        allSame = false;
                        break;
                    }
                }
                if (allSame) {
                    isDuplicate = true;
                    break;
                }
            }
            
            if (!isDuplicate) {
                uniqueVectors.push(vec);
            }
        }
        
        return uniqueVectors;
    }
    
    function calculateAndShowEigenvalues() {
        if (!getMatrixFromInputs()) {
            alert('请输入有效的矩阵元素！');
            return;
        }
        
        try {
            const eigenvalues = calculateEigenvalues(currentMatrix);
            
            const validEigenvalues = eigenvalues.filter(ev => isEigenvalueValid(ev));
            
            if (validEigenvalues.length === 0) {
                alert('无法计算有效的特征值！');
                return;
            }
            
            const eigenvalueGroups = [];
            
            for (const eigenvalue of validEigenvalues) {
                const groupIndex = findEigenvalueGroup(eigenvalue, eigenvalueGroups);
                
                if (groupIndex >= 0) {
                    eigenvalueGroups[groupIndex].algebraicMultiplicity++;
                } else {
                    const eigenvectors = calculateEigenvectors(currentMatrix, eigenvalue);
                    
                    const uniqueEigenvectors = eigenvectors ? 
                        removeDuplicateVectors(eigenvectors) : [];
                    
                    eigenvalueGroups.push({
                        eigenvalue: eigenvalue,
                        algebraicMultiplicity: 1,
                        geometricMultiplicity: uniqueEigenvectors.length,
                        eigenvectors: uniqueEigenvectors
                    });
                }
            }
            
            displayEigenvalues(eigenvalueGroups);
            showStep(3);
        } catch (error) {
            alert('计算特征值时出错：' + error.message);
        }
    }
    
    // 从输入框获取矩阵
    function getMatrixFromInputs() {
        const inputs = matrixContainer.querySelectorAll('input');
        currentMatrix = [];
        
        for (let i = 0; i < matrixOrder; i++) {
            currentMatrix[i] = [];
            for (let j = 0; j < matrixOrder; j++) {
                const inputValue = inputs[i * matrixOrder + j].value;
                const numValue = parseFloat(inputValue);
                
                if (isNaN(numValue)) {
                    return false;
                }
                
                currentMatrix[i][j] = numValue;
            }
        }
        
        return true;
    }
    
    // 计算特征值
    function calculateEigenvalues(matrix) {
        const n = matrix.length;
        
        if (n === 1) {
            return [matrix[0][0]];
        } else if (n === 2) {
            return calculateEigenvalues2x2(matrix);
        } else if (n === 3) {
            return calculateEigenvalues3x3(matrix);
        } else {
            return calculateEigenvaluesQR(matrix);
        }
    }
    
    // 计算2x2矩阵的特征值
    function calculateEigenvalues2x2(matrix) {
        const a = matrix[0][0];
        const b = matrix[0][1];
        const c = matrix[1][0];
        const d = matrix[1][1];
        
        const trace = a + d;
        const determinant = a * d - b * c;
        const discriminant = trace * trace - 4 * determinant;
        
        if (discriminant >= 0) {
            const sqrtDiscriminant = Math.sqrt(discriminant);
            return [
                (trace + sqrtDiscriminant) / 2,
                (trace - sqrtDiscriminant) / 2
            ];
        } else {
            const realPart = trace / 2;
            const imaginaryPart = Math.sqrt(-discriminant) / 2;
            return [
                { real: realPart, imaginary: imaginaryPart },
                { real: realPart, imaginary: -imaginaryPart }
            ];
        }
    }
    
    // 计算3x3矩阵的特征值
    function calculateEigenvalues3x3(matrix) {
        const a = matrix[0][0];
        const b = matrix[0][1];
        const c = matrix[0][2];
        const d = matrix[1][0];
        const e = matrix[1][1];
        const f = matrix[1][2];
        const g = matrix[2][0];
        const h = matrix[2][1];
        const i = matrix[2][2];
        
        const p1 = b * c * g + a * f * h + c * d * h + b * d * i + a * e * i + c * e * g;
        const p2 = c * e * g + b * d * i + a * f * h + c * d * h + b * c * g + a * e * i;
        
        const trace = a + e + i;
        const determinant = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
        const minorSum = (e * i - f * h) + (a * i - c * g) + (a * e - b * d);
        
        const p = -trace;
        const q = minorSum;
        const r = -determinant;
        
        return solveCubicEquation(p, q, r);
    }
    
    // 解三次方程 x³ + px² + qx + r = 0
    function solveCubicEquation(p, q, r) {
        const a = 1;
        const b = p;
        const c = q;
        const d = r;
        
        const f = (3 * c / a - b * b / (a * a)) / 3;
        const g = (2 * b * b * b / (a * a * a) - 9 * b * c / (a * a) + 27 * d / a) / 27;
        const h = g * g / 4 + f * f * f / 27;
        
        if (Math.abs(h) < 1e-10) {
            const p_val = -b / (3 * a);
            
            if (Math.abs(f) < 1e-10 && Math.abs(g) < 1e-10) {
                return [p_val, p_val, p_val];
            } else {
                const i = Math.sqrt(g * g / 4);
                const j = Math.cbrt(i);
                const l = j * -1;
                
                return [
                    2 * j + p_val,
                    l + p_val,
                    l + p_val
                ];
            }
        } else if (h < 0) {
            const i = Math.sqrt(g * g / 4 - h);
            const j = Math.cbrt(i);
            
            let k;
            if (Math.abs(i) < 1e-10) {
                k = 0;
            } else {
                const arg = -g / (2 * i);
                const clampedArg = Math.max(-1, Math.min(1, arg));
                k = Math.acos(clampedArg);
            }
            
            const l = j * -1;
            const m = Math.cos(k / 3);
            const n = Math.sqrt(3) * Math.sin(k / 3);
            const p_val = -b / (3 * a);
            
            return [
                2 * j * Math.cos(k / 3) + p_val,
                l * (m + n) + p_val,
                l * (m - n) + p_val
            ];
        } else {
            const R = -g / 2 + Math.sqrt(h);
            const S = Math.cbrt(R);
            const T = -g / 2 - Math.sqrt(h);
            const U = Math.cbrt(T);
            const p_val = -b / (3 * a);
            
            const realPart = p_val + S + U;
            const imaginaryPart = (S - U) * Math.sqrt(3) / 2;
            
            return [
                realPart,
                { real: p_val - (S + U) / 2, imaginary: imaginaryPart },
                { real: p_val - (S + U) / 2, imaginary: -imaginaryPart }
            ];
        }
    }
    
    // 使用QR算法计算特征值
    function calculateEigenvaluesQR(matrix) {
        const n = matrix.length;
        let A = JSON.parse(JSON.stringify(matrix));
        const maxIterations = 100;
        const tolerance = 1e-10;
        
        for (let iter = 0; iter < maxIterations; iter++) {
            const shift = A[n-1][n-1];
            
            for (let i = 0; i < n; i++) {
                A[i][i] -= shift;
            }
            
            const { Q, R } = qrDecomposition(A);
            A = matrixMultiply(R, Q);
            
            for (let i = 0; i < n; i++) {
                A[i][i] += shift;
            }
            
            let converged = true;
            for (let i = 1; i < n; i++) {
                for (let j = 0; j < i; j++) {
                    if (Math.abs(A[i][j]) > tolerance) {
                        converged = false;
                        break;
                    }
                }
                if (!converged) break;
            }
            
            if (converged) break;
        }
        
        const eigenvalues = [];
        for (let i = 0; i < n; i++) {
            eigenvalues.push(A[i][i]);
        }
        
        return eigenvalues.sort((a, b) => b - a);
    }
    
    // QR分解
    function qrDecomposition(matrix) {
        const n = matrix.length;
        const Q = identityMatrix(n);
        let R = JSON.parse(JSON.stringify(matrix));
        
        for (let k = 0; k < n - 1; k++) {
            const x = [];
            for (let i = k; i < n; i++) {
                x.push(R[i][k]);
            }
            
            const norm = Math.sqrt(x.reduce((sum, val) => sum + val * val, 0));
            if (norm === 0) continue;
            
            const v = [...x];
            v[0] += norm * (x[0] >= 0 ? 1 : -1);
            const vNorm = Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));
            if (vNorm === 0) continue;
            
            for (let i = 0; i < v.length; i++) {
                v[i] /= vNorm;
            }
            
            const H = identityMatrix(n);
            for (let i = k; i < n; i++) {
                for (let j = k; j < n; j++) {
                    H[i][j] -= 2 * v[i - k] * v[j - k];
                }
            }
            
            R = matrixMultiply(H, R);
            Q = matrixMultiply(Q, H);
        }
        
        return { Q, R };
    }
    
    // 矩阵乘法
    function matrixMultiply(A, B) {
        const n = A.length;
        const C = [];
        
        for (let i = 0; i < n; i++) {
            C[i] = [];
            for (let j = 0; j < n; j++) {
                C[i][j] = 0;
                for (let k = 0; k < n; k++) {
                    C[i][j] += A[i][k] * B[k][j];
                }
            }
        }
        
        return C;
    }
    
    // 生成单位矩阵
    function identityMatrix(n) {
        const matrix = [];
        for (let i = 0; i < n; i++) {
            matrix[i] = [];
            for (let j = 0; j < n; j++) {
                matrix[i][j] = i === j ? 1 : 0;
            }
        }
        return matrix;
    }
    
    // 矩阵减法：A - B
    function matrixSubtract(A, B) {
        const n = A.length;
        const C = [];
        
        for (let i = 0; i < n; i++) {
            C[i] = [];
            for (let j = 0; j < n; j++) {
                C[i][j] = A[i][j] - B[i][j];
            }
        }
        
        return C;
    }
    
    // 计算 A - λI（支持复特征值）
    function matrixMinusLambdaI(matrix, lambda) {
        const n = matrix.length;
        const result = [];
        
        for (let i = 0; i < n; i++) {
            result[i] = [];
            for (let j = 0; j < n; j++) {
                result[i][j] = toComplex(matrix[i][j]);
            }
        }
        
        for (let i = 0; i < n; i++) {
            result[i][i] = complexSubtract(result[i][i], lambda);
        }
        
        return result;
    }
    
    // 复数版高斯消元法求解齐次线性方程组 Ax = 0
    function gaussianEliminationHomogeneousComplex(matrix) {
        const n = matrix.length;
        const m = matrix[0].length;
        const A = [];
        
        for (let i = 0; i < n; i++) {
            A[i] = [];
            for (let j = 0; j < m; j++) {
                A[i][j] = toComplex(matrix[i][j]);
            }
        }
        
        let lead = 0;
        for (let r = 0; r < n; r++) {
            if (lead >= m) {
                break;
            }
            
            let i = r;
            while (complexIsZero(A[i][lead])) {
                i++;
                if (i === n) {
                    i = r;
                    lead++;
                    if (lead === m) {
                        break;
                    }
                }
            }
            
            if (lead >= m) {
                break;
            }
            
            [A[i], A[r]] = [A[r], A[i]];
            
            const pivot = A[r][lead];
            if (!complexIsZero(pivot)) {
                for (let j = lead; j < m; j++) {
                    A[r][j] = complexDivide(A[r][j], pivot);
                }
            }
            
            for (let i = 0; i < n; i++) {
                if (i !== r && !complexIsZero(A[i][lead])) {
                    const factor = A[i][lead];
                    for (let j = lead; j < m; j++) {
                        A[i][j] = complexSubtract(A[i][j], complexMultiply(factor, A[r][j]));
                    }
                }
            }
            
            lead++;
        }
        
        const pivotCols = [];
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < m; c++) {
                if (complexIsEqual(A[r][c], 1)) {
                    pivotCols.push(c);
                    break;
                }
            }
        }
        
        const freeVars = [];
        for (let c = 0; c < m; c++) {
            if (!pivotCols.includes(c)) {
                freeVars.push(c);
            }
        }
        
        if (freeVars.length === 0) {
            return null;
        }
        
        const solutions = [];
        for (const freeVar of freeVars) {
            const solution = new Array(m).fill(null).map(() => ({ real: 0, imaginary: 0 }));
            solution[freeVar] = { real: 1, imaginary: 0 };
            
            for (let r = n - 1; r >= 0; r--) {
                let pivotCol = -1;
                for (let c = 0; c < m; c++) {
                    if (complexIsEqual(A[r][c], 1)) {
                        pivotCol = c;
                        break;
                    }
                }
                
                if (pivotCol >= 0) {
                    let sum = { real: 0, imaginary: 0 };
                    for (let c = pivotCol + 1; c < m; c++) {
                        sum = complexAdd(sum, complexMultiply(A[r][c], solution[c]));
                    }
                    solution[pivotCol] = complexSubtract({ real: 0, imaginary: 0 }, sum);
                }
            }
            
            solutions.push(solution);
        }
        
        return solutions;
    }
    
    // 高斯消元法求解齐次线性方程组 Ax = 0
    function gaussianEliminationHomogeneous(matrix) {
        const n = matrix.length;
        const m = matrix[0].length;
        const A = JSON.parse(JSON.stringify(matrix));
        
        let lead = 0;
        for (let r = 0; r < n; r++) {
            if (lead >= m) {
                break;
            }
            
            let i = r;
            while (Math.abs(A[i][lead]) < 1e-10) {
                i++;
                if (i === n) {
                    i = r;
                    lead++;
                    if (lead === m) {
                        break;
                    }
                }
            }
            
            if (lead >= m) {
                break;
            }
            
            [A[i], A[r]] = [A[r], A[i]];
            
            const pivot = A[r][lead];
            if (Math.abs(pivot) > 1e-10) {
                for (let j = lead; j < m; j++) {
                    A[r][j] /= pivot;
                }
            }
            
            for (let i = 0; i < n; i++) {
                if (i !== r && Math.abs(A[i][lead]) > 1e-10) {
                    const factor = A[i][lead];
                    for (let j = lead; j < m; j++) {
                        A[i][j] -= factor * A[r][j];
                    }
                }
            }
            
            lead++;
        }
        
        const pivotCols = [];
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < m; c++) {
                if (Math.abs(A[r][c] - 1) < 1e-10) {
                    pivotCols.push(c);
                    break;
                }
            }
        }
        
        const freeVars = [];
        for (let c = 0; c < m; c++) {
            if (!pivotCols.includes(c)) {
                freeVars.push(c);
            }
        }
        
        if (freeVars.length === 0) {
            return null;
        }
        
        const solutions = [];
        for (const freeVar of freeVars) {
            const solution = new Array(m).fill(0);
            solution[freeVar] = 1;
            
            for (let r = n - 1; r >= 0; r--) {
                let pivotCol = -1;
                for (let c = 0; c < m; c++) {
                    if (Math.abs(A[r][c] - 1) < 1e-10) {
                        pivotCol = c;
                        break;
                    }
                }
                
                if (pivotCol >= 0) {
                    let sum = 0;
                    for (let c = pivotCol + 1; c < m; c++) {
                        sum += A[r][c] * solution[c];
                    }
                    solution[pivotCol] = -sum;
                }
            }
            
            solutions.push(solution);
        }
        
        return solutions;
    }
    
    // 归一化向量（实数版本）
    function normalizeVector(vector) {
        const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
        if (norm < 1e-10) {
            return vector;
        }
        return vector.map(val => val / norm);
    }
    
    // 归一化复向量
    function normalizeVectorComplex(vector) {
        let normSquared = 0;
        for (const val of vector) {
            const abs = complexAbs(val);
            normSquared += abs * abs;
        }
        const norm = Math.sqrt(normSquared);
        
        if (norm < 1e-10) {
            return vector;
        }
        
        return vector.map(val => complexDivide(val, norm));
    }
    
    // 计算特征向量（支持复特征值）
    function calculateEigenvectors(matrix, eigenvalue) {
        const A = matrixMinusLambdaI(matrix, eigenvalue);
        const solutions = gaussianEliminationHomogeneousComplex(A);
        
        if (!solutions) {
            return null;
        }
        
        if (isComplex(eigenvalue)) {
            const eigenvectors = solutions.map(solution => normalizeVectorComplex(solution));
            return eigenvectors;
        } else {
            const realSolutions = solutions.map(solution => 
                solution.map(v => isComplex(v) ? v.real : v)
            );
            const eigenvectors = realSolutions.map(solution => normalizeVector(solution));
            return eigenvectors;
        }
    }
    
    // 显示特征值和特征向量
    function displayEigenvalues(eigenvaluesWithEigenvectors) {
        resultContainer.innerHTML = '';
        
        const title = document.createElement('div');
        title.className = 'result-title';
        title.textContent = `该${matrixOrder}阶方阵的特征值及对应的特征向量为：`;
        resultContainer.appendChild(title);
        
        let isDefective = false;
        for (const item of eigenvaluesWithEigenvectors) {
            if (item.algebraicMultiplicity > item.geometricMultiplicity) {
                isDefective = true;
                break;
            }
        }
        
        if (isDefective) {
            const notice = document.createElement('div');
            notice.className = 'defective-notice';
            notice.textContent = '注意：该矩阵是亏损矩阵（不可对角化），存在特征值的几何重数小于代数重数的情况。';
            resultContainer.appendChild(notice);
        }
        
        const list = document.createElement('ul');
        list.className = 'eigenvalues-list';
        
        eigenvaluesWithEigenvectors.forEach((item, index) => {
            const eigenvalue = item.eigenvalue;
            const eigenvectors = item.eigenvectors;
            const algebraicMultiplicity = item.algebraicMultiplicity;
            const geometricMultiplicity = item.geometricMultiplicity;
            
            const li = document.createElement('li');
            const valueStr = complexToString(eigenvalue);
            
            let content = `<span class="eigenvalue-label">λ${index + 1}:</span> <span class="eigenvalue-value">${valueStr}</span>`;
            
            if (algebraicMultiplicity > 1) {
                content += `<span class="multiplicity-info"> (代数重数: ${algebraicMultiplicity}, 几何重数: ${geometricMultiplicity})</span>`;
            }
            
            if (eigenvectors && eigenvectors.length > 0) {
                content += '<div class="eigenvectors-section">';
                content += `<span class="eigenvectors-label">对应的${geometricMultiplicity}个线性无关特征向量：</span>`;
                content += '<div class="eigenvectors-list">';
                
                eigenvectors.forEach((vector, vecIndex) => {
                    const vectorStr = vector.map(v => complexToString(v)).join(', ');
                    
                    content += `<div class="eigenvector-item">`;
                    content += `<span class="eigenvector-label">v${index + 1}-${vecIndex + 1}:</span> `;
                    content += `<span class="eigenvector-value">[${vectorStr}]</span>`;
                    content += `</div>`;
                });
                
                content += '</div>';
                content += '</div>';
            } else if (geometricMultiplicity === 0) {
                content += '<div class="eigenvectors-section">';
                content += '<span class="eigenvectors-label">注意：无法计算该特征值对应的特征向量</span>';
                content += '</div>';
            }
            
            li.innerHTML = content;
            list.appendChild(li);
        });
        
        resultContainer.appendChild(list);
    }
    
    // 显示指定步骤
    function showStep(stepNum) {
        step1.style.display = stepNum === 1 ? 'block' : 'none';
        step2.style.display = stepNum === 2 ? 'block' : 'none';
        step3.style.display = stepNum === 3 ? 'block' : 'none';
    }
    
    // 返回步骤1
    function goToStep1() {
        showStep(1);
    }
    
    // 返回步骤2
    function goToStep2() {
        showStep(2);
    }
    
    // 重置计算器
    function resetCalculator() {
        matrixOrder = 2;
        matrixOrderSelect.value = '2';
        currentMatrix = [];
        showStep(1);
    }
});