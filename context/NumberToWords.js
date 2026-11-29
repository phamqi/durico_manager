function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

function numberToWords(num) {
  const textArray = [
    { n: 0, t: " không" },
    { n: 1, t: " một" },
    { n: 2, t: " hai" },
    { n: 3, t: " ba" },
    { n: 4, t: " bốn" },
    { n: 5, t: " năm" },
    { n: 6, t: " sáu" },
    { n: 7, t: " bảy" },
    { n: 8, t: " tám" },
    { n: 9, t: " chín" },
  ];
  const secondsText = [
    "",
    " mươi",
    " trăm",
    " nghìn",
    " mươi",
    " trăm",
    " triệu",
    " mươi",
    " trăm",
    " tỷ",
    " mươi",
    " trăm",
    " triệu",
  ];
  const arrayOfDigits = Array.from(String(num), Number);
  const arrayOfDigitsReverse = arrayOfDigits.reverse();
  if (num <= 0 || parseInt(num) > 999999999999) {
    return num <= 0 ? "Không đồng" : "Số tiền quá lớn";
  } else {
    let word = " đồng";
    for (let x = 0; x <= arrayOfDigitsReverse.length; x++) {
      let a = arrayOfDigitsReverse[x];
      let prevWord = word;
      for (let y = 0; y < textArray.length; y++) {
        if (a === 0) {
          if ((x + 2) % 3 === 0 && arrayOfDigitsReverse[x - 1] !== 0) {
            word = " lẻ" + prevWord;
          }
          if (
            (x === 2 && arrayOfDigitsReverse[0] !== 0) ||
            (x === 2 && arrayOfDigitsReverse[1] !== 0) ||
            (x == 5 && arrayOfDigitsReverse[3] !== 0) ||
            (x == 5 && arrayOfDigitsReverse[4] !== 0)
          ) {
            word = " không" + secondsText[x] + prevWord;
          }
          if (
            (x === 3 && arrayOfDigitsReverse[4] !== 0) ||
            (x === 3 &&
              arrayOfDigitsReverse[5] !== 0 &&
              x === 3 &&
              arrayOfDigitsReverse[6] !== 0) ||
            (x === 6 && arrayOfDigitsReverse[7] !== 0) ||
            (x === 6 &&
              arrayOfDigitsReverse[8] !== 0 &&
              x === 6 &&
              arrayOfDigitsReverse[9] !== 0)
          ) {
            word = secondsText[x] + prevWord;
          }
          if (
            (x === 6 && arrayOfDigitsReverse[7] !== 0) ||
            (x === 6 && arrayOfDigitsReverse[8] !== 0) ||
            (x === 9 && arrayOfDigitsReverse[10] !== 0) ||
            (x === 9 && arrayOfDigitsReverse[11] !== 0)
          ) {
            word = secondsText[x] + prevWord;
          }
        } else {
          if (a === textArray[y].n) {
            if (
              a === 5 ||
              (x % 3 === 0 && a === 1) ||
              ((x + 2) % 3 === 0 && a === 1)
            ) {
              if (
                a === 5 &&
                x !== arrayOfDigitsReverse.length - 1 &&
                x % 3 === 0
              ) {
                word = " lăm" + secondsText[x] + prevWord;
              } else {
                word = " năm" + secondsText[x] + prevWord;
              }
              if (a === 1) {
                if ((x + 2) % 3 === 0) {
                  word = " mười" + prevWord;
                }
                if (x % 3 === 0) {
                  if (
                    arrayOfDigitsReverse[x + 1] === 1 ||
                    arrayOfDigitsReverse[x + 1] === 0
                  ) {
                    word = " một" + secondsText[x] + prevWord;
                  } else {
                    word = " mốt" + secondsText[x] + prevWord;
                  }
                }
              }
            } else {
              word = textArray[y].t + secondsText[x] + prevWord;
            }
          }
        }
      }
    }
    let c = word.trim();
    return capitalizeFirstLetter(c);
  }
}
export default numberToWords;
