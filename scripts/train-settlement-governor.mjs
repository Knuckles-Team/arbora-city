// Offline calibration for the versioned planetary settlement model.
// Run with Node. The browser executes only the quantized forward pass.
let counter = 317130
function random() {
  counter = (Math.imul(counter, 1664525) + 1013904223) >>> 0
  return counter / 4294967296
}

const hiddenSize = 8
const featureCount = 6
const outputCount = 4
const hiddenWeights = Array.from({ length: hiddenSize * featureCount }, () => (random() - 0.5) * 0.8)
const outputWeights = Array.from({ length: outputCount * hiddenSize }, () => (random() - 0.5) * 0.65)
const hiddenBias = Array.from({ length: hiddenSize }, () => 0.15)
const outputBias = Array.from({ length: outputCount }, () => 0.15)
const clamp = x => Math.max(0, Math.min(1, x))

function teacher([food, housing, jobs, reserve, labour, growth]) {
  return [
    clamp(0.1 + food * 0.79 + growth * 0.09 - reserve * 0.24),
    clamp(0.08 + housing * 0.76 + growth * 0.15 - food * 0.19 - reserve * 0.22),
    clamp(0.03 + jobs * 0.72 + labour * 0.16 + growth * 0.16 - food * 0.18 - reserve * 0.16),
    clamp(0.18 + reserve * 0.79 - food * 0.22 - housing * 0.11 - jobs * 0.11),
  ]
}

for (let iteration = 0; iteration < 48_000; iteration++) {
  const features = Array.from({ length: featureCount }, () => random())
  const rate = iteration < 24_000 ? 0.023 : 0.009
  const hidden = hiddenBias.map((bias, h) => {
    let value = bias
    for (let j = 0; j < featureCount; j++) value += hiddenWeights[h * featureCount + j] * features[j]
    return clamp(value)
  })
  const targets = teacher(features)
  const hiddenGradient = new Float64Array(hiddenSize)
  for (let out = 0; out < outputCount; out++) {
    const start = out * hiddenSize
    let value = outputBias[out]
    for (let h = 0; h < hiddenSize; h++) value += outputWeights[start + h] * hidden[h]
    const error = value - targets[out]
    for (let h = 0; h < hiddenSize; h++) {
      hiddenGradient[h] += error * outputWeights[start + h]
      outputWeights[start + h] -= rate * error * hidden[h]
    }
    outputBias[out] -= rate * error
  }
  for (let h = 0; h < hiddenSize; h++) {
    if (hidden[h] <= 0 || hidden[h] >= 1) continue
    hiddenBias[h] -= rate * hiddenGradient[h]
    for (let j = 0; j < featureCount; j++) hiddenWeights[h * featureCount + j] -= rate * hiddenGradient[h] * features[j]
  }
}
const weights = values => values.map(weight => Math.round(weight * 64))
const biases = values => values.map(bias => Math.round(255 * 64 * bias))
console.log(JSON.stringify({
  hiddenWeights: weights(hiddenWeights), hiddenBias: biases(hiddenBias),
  outputWeights: weights(outputWeights), outputBias: biases(outputBias),
}, null, 2))
