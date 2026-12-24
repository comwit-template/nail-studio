/** Belleza 대문자의 너비(em). 이름을 바꿔도 타원 양쪽의 글자가 화면 너비를 꽉 채우게 글자 크기를 셈한다. */
const WIDTH: Record<string, number> = { A: 0.63, B: 0.64, C: 0.63, D: 0.71, E: 0.56, F: 0.48, G: 0.68, H: 0.68, I: 0.27, J: 0.28, K: 0.61, L: 0.49, M: 0.89, N: 0.68, O: 0.73, P: 0.55, Q: 0.73, R: 0.64, S: 0.56, T: 0.54, U: 0.66, V: 0.6, W: 0.86, X: 0.65, Y: 0.56, Z: 0.57, ' ': 0.25 }
export const widthOf = (text: string): number => [...text.toUpperCase()].reduce((sum, letter) => sum + (WIDTH[letter] ?? 0.6), 0)
