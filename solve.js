const fs = require('fs');

// Convert from any base to decimal (FIXED VERSION)
function baseToDecimal(value, base) {
    const baseNum = parseInt(base);
    let result = BigInt(0);
    let power = BigInt(0);
    
    // Process digits from right to left (correct way)
    for (let i = value.length - 1; i >= 0; i--) {
        let digit = value[i];
        let digitValue;
        
        if (digit >= '0' && digit <= '9') {
            digitValue = parseInt(digit);
        } else {
            // Handle a=10, b=11, c=12, etc.
            digitValue = digit.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0) + 10;
        }
        
        if (digitValue >= baseNum) {
            throw new Error(`Invalid digit ${digit} for base ${base}`);
        }
        
        result += BigInt(digitValue) * (BigInt(baseNum) ** power);
        power++;
    }
    
    return result;
}

// Lagrange interpolation to find f(0) = secret (FIXED VERSION)
function findSecret(points) {
    let secret = BigInt(0);
    
    for (let i = 0; i < points.length; i++) {
        let xi = points[i].x;
        let yi = points[i].y;
        
        // Calculate Li(0) = product of (0-xj)/(xi-xj) for all j≠i
        let numerator = BigInt(1);
        let denominator = BigInt(1);
        
        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                let xj = points[j].x;
                numerator *= (BigInt(0) - xj);  // This is -xj
                denominator *= (xi - xj);
            }
        }
        
        // Add yi * Li(0) to the result
        secret += yi * numerator / denominator;
    }
    
    return secret;
}

// Solve a single test case
function solveCase(filename) {
    console.log(`\nSolving ${filename}:`);
    console.log('-'.repeat(20));
    
    // Read JSON file
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const k = data.keys.k;
    
    // Extract points and decode Y values
    const points = [];
    for (let i = 1; i <= data.keys.n; i++) {
        if (data[i]) {
            const x = BigInt(i);
            const y = baseToDecimal(data[i].value, data[i].base);
            points.push({ x, y });
            console.log(`Point ${i}: (${x}, ${y})`);
        }
    }
    
    // Use only k points for interpolation
    const selectedPoints = points.slice(0, k);
    console.log(`\nUsing ${k} points for interpolation...`);
    
    // Find the secret
    const secret = findSecret(selectedPoints);
    console.log(`Secret: ${secret}`);
    
    return secret;
}

// Main function
function main() {
    console.log('Polynomial Secret Solver');
    console.log('========================');
    
    try {
        const secret1 = solveCase('testcase1.json');
        const secret2 = solveCase('testcase2.json');
        
        console.log('\n' + '='.repeat(40));
        console.log('FINAL RESULTS:');
        console.log('='.repeat(40));
        console.log(`Test Case 1: ${secret1}`);
        console.log(`Test Case 2: ${secret2}`);
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Run the program
main();