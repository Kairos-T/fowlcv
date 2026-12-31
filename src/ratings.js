export const ratingStyles = [['text','Text only'],['circles','Circles'],['squares','Squares'],['stars','Stars'],['bar','Progress bar']];
export const isRatingStyle = value => ['circles','squares','stars','bar'].includes(value);
export const ratingSteps = value => [5,6,10].includes(Number(value)) ? Number(value) : 6;
export const ratingValue = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
export function ratingMarkup(value, style, steps=6) {
  const ratio=ratingValue(value);if(ratio===null||!isRatingStyle(style))return '';
  const count=ratingSteps(steps),filled=Math.round(ratio*count);
  const accessible=`${filled} out of ${count}`;
  const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1 6.2-5.6-3-5.6 3 1-6.2L2.9 9.6l6.3-.9Z"/></svg>';
  return `<span class="rating-graphic rating-${style}" role="img" aria-label="${accessible}">${style==='bar'?`<span class="rating-track"><span style="width:${ratio*100}%"></span></span>`:Array.from({length:count},(_,index)=>`<span class="rating-mark ${index<filled?'filled':''}" aria-hidden="true">${style==='stars'?star:''}</span>`).join('')}</span>`;
}
