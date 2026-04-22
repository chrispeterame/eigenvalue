document.addEventListener('DOMContentLoaded', function() {
    // 全局变量
    let matrixOrder = 2;
    let currentMatrix = [];
    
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
    
    // 计算并显示特征值
    function calculateAndShowEigenvalues() {
        if (!getMatrixFromInputs()) {
            alert('请输入有效的矩阵元素！');
            return;
        }
        
        try {
            const eigenvalues = calculateEigenvalues(currentMatrix);
            displayEigenvalues(eigenvalues);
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
        
        if (h <= 0) {
            const i = Math.sqrt(g * g / 4 - h);
            const j = Math.cbrt(i);
            const k = Math.acos(-g / (2 * i));
            const l = j * -1;
            const m = Math.cos(k / 3);
            const n = Math.sqrt(3) * Math.sin(k / 3);
            const p = -b / (3 * a);
            
            return [
                2 * j * Math.cos(k / 3) + p,
                l * (m + n) + p,
                l * (m - n) + p
            ];
        } else {
            const R = -g / 2 + Math.sqrt(h);
            const S = Math.cbrt(R);
            const T = -g / 2 - Math.sqrt(h);
            const U = Math.cbrt(T);
            const p = -b / (3 * a);
            
            const realPart = p + S + U;
            const imaginaryPart = (S - U) * Math.sqrt(3) / 2;
            
            return [
                realPart,
                { real: p - (S + U) / 2, imaginary: imaginaryPart },
                { real: p - (S + U) / 2, imaginary: -imaginaryPart }
            ];
        }
    }
    
    // 检查矩阵中是否包含无效值（NaN或Infinity）
    function hasInvalidValues(matrix) {
        const n = matrix.length;
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (!isValidNumber(matrix[i][j])) {
                    return true;
                }
            }
        }
        return false;
    }
    
    // 使用QR算法计算特征值
    function calculateEigenvaluesQR(matrix) {
        const n = matrix.length;
        let A = JSON.parse(JSON.stringify(matrix));
        const maxIterations = 200;
        const tolerance = 1e-10;
        
        if (hasInvalidValues(A)) {
            throw new Error('矩阵包含无效值（NaN或Infinity）');
        }
        
        for (let iter = 0; iter < maxIterations; iter++) {
            const shift = A[n-1][n-1];
            
            if (!isValidNumber(shift)) {
                throw new Error('数值计算不稳定，出现了无效值');
            }
            
            for (let i = 0; i < n; i++) {
                A[i][i] -= shift;
            }
            
            const { Q, R } = qrDecomposition(A);
            A = matrixMultiply(R, Q);
            
            if (hasInvalidValues(A)) {
                throw new Error('QR分解过程中出现数值不稳定');
            }
            
            for (let i = 0; i < n; i++) {
                A[i][i] += shift;
            }
            
            let converged = true;
            for (let i = 1; i < n; i++) {
                for (let j = 0; j < i; j++) {
                    if (!isValidNumber(A[i][j]) || Math.abs(A[i][j]) > tolerance) {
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
            if (!isValidNumber(A[i][i])) {
                throw new Error('计算结果包含无效值，可能是矩阵奇异或数值不稳定');
            }
            eigenvalues.push(A[i][i]);
        }
        
        return eigenvalues.sort((a, b) => {
            if (!isValidNumber(a) || !isValidNumber(b)) return 0;
            return b - a;
        });
    }
    
    // QR分解
    function qrDecomposition(matrix) {
        const n = matrix.length;
        const Q = identityMatrix(n);
        let R = JSON.parse(JSON.stringify(matrix));
        const epsilon = 1e-12;
        
        for (let k = 0; k < n - 1; k++) {
            const x = [];
            for (let i = k; i < n; i++) {
                x.push(R[i][k]);
            }
            
            const squaredNorm = x.reduce((sum, val) => {
                if (!isValidNumber(val)) return sum;
                return sum + val * val;
            }, 0);
            
            const norm = Math.sqrt(squaredNorm);
            if (norm < epsilon) continue;
            
            const v = [...x];
            v[0] += norm * (x[0] >= 0 ? 1 : -1);
            
            const vSquaredNorm = v.reduce((sum, val) => {
                if (!isValidNumber(val)) return sum;
                return sum + val * val;
            }, 0);
            
            const vNorm = Math.sqrt(vSquaredNorm);
            if (vNorm < epsilon) continue;
            
            for (let i = 0; i < v.length; i++) {
                if (isValidNumber(v[i])) {
                    v[i] /= vNorm;
                } else {
                    v[i] = 0;
                }
            }
            
            const H = identityMatrix(n);
            for (let i = k; i < n; i++) {
                for (let j = k; j < n; j++) {
                    const vi = v[i - k];
                    const vj = v[j - k];
                    if (isValidNumber(vi) && isValidNumber(vj)) {
                        H[i][j] -= 2 * vi * vj;
                    }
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
    
    // 检查是否为有效数字
    function isValidNumber(num) {
        return typeof num === 'number' && !isNaN(num) && isFinite(num);
    }
    
    // 格式化数字，智能显示
    function formatNumber(num) {
        if (!isValidNumber(num)) {
            if (num === null) return 'null';
            if (num === undefined) return 'undefined';
            if (isNaN(num)) return 'NaN';
            if (!isFinite(num)) return num > 0 ? '∞' : '-∞';
            return String(num);
        }
        
        if (Math.abs(num - Math.round(num)) < 1e-10) {
            return Math.round(num).toString();
        }
        
        let formatted = num.toPrecision(8);
        formatted = formatted.replace(/\.?0+$/, '');
        return formatted;
    }
    
    // 检查是否为复数对象
    function isComplexNumber(obj) {
        return obj !== null && 
               typeof obj === 'object' && 
               'real' in obj && 
               'imaginary' in obj &&
               isValidNumber(obj.real) &&
               isValidNumber(obj.imaginary);
    }
    
    // 检查数字是否接近0
    function isNearZero(num) {
        return isValidNumber(num) && Math.abs(num) < 1e-10;
    }
    
    // 显示特征值
    function displayEigenvalues(eigenvalues) {
        resultContainer.innerHTML = '';
        
        const title = document.createElement('div');
        title.className = 'result-title';
        title.textContent = `该${matrixOrder}阶方阵的特征值为：`;
        resultContainer.appendChild(title);
        
        const list = document.createElement('ul');
        list.className = 'eigenvalues-list';
        
        eigenvalues.forEach((eigenvalue, index) => {
            const li = document.createElement('li');
            let valueStr;
            
            if (eigenvalue === null || eigenvalue === undefined) {
                valueStr = formatNumber(eigenvalue);
            } else if (isComplexNumber(eigenvalue)) {
                const real = eigenvalue.real;
                const imaginary = eigenvalue.imaginary;
                
                const realStr = formatNumber(real);
                const imagAbsStr = formatNumber(Math.abs(imaginary));
                
                if (isNearZero(real)) {
                    if (isNearZero(imaginary)) {
                        valueStr = '0';
                    } else if (imaginary > 0) {
                        valueStr = isNearZero(Math.abs(imaginary) - 1) ? 'i' : `${imagAbsStr}i`;
                    } else {
                        valueStr = isNearZero(Math.abs(imaginary) - 1) ? '-i' : `-${imagAbsStr}i`;
                    }
                } else {
                    if (isNearZero(imaginary)) {
                        valueStr = realStr;
                    } else if (imaginary > 0) {
                        const imagPart = isNearZero(Math.abs(imaginary) - 1) ? 'i' : `${imagAbsStr}i`;
                        valueStr = `${realStr} + ${imagPart}`;
                    } else {
                        const imagPart = isNearZero(Math.abs(imaginary) - 1) ? 'i' : `${imagAbsStr}i`;
                        valueStr = `${realStr} - ${imagPart}`;
                    }
                }
            } else if (isValidNumber(eigenvalue)) {
                valueStr = formatNumber(eigenvalue);
            } else {
                valueStr = formatNumber(eigenvalue);
            }
            
            li.innerHTML = `<span class="eigenvalue-label">λ${index + 1}:</span> <span class="eigenvalue-value">${valueStr}</span>`;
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