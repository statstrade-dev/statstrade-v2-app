// statstrade-web.feature.reputation.curve-math/bonusAt [3] 
export function bonusAt(definition,progress){
  let coeff = definition.coefficients || {};
  let bias = Number(coeff.bias || 1);
  let steep = Number(coeff.steep || 1);
  let p = Math.max(0,Math.min(1,progress));
  let remaining = 1 - p;
  if(definition.type == "power"){
    remaining = Math.pow(remaining,bias);
  }
  else if(definition.type == "smoothstep"){
    let x = Math.pow(p,bias);
    remaining = Math.pow(1 - ((3 * x * x) - (2 * x * x * x)),steep);
  }
  else if(definition.type == "cosine"){
    remaining = Math.pow(0.5 * (1 + Math.cos(Math.PI * Math.pow(p,bias))),steep);
  }
  else if(definition.type == "sigmoid"){
    remaining = ((p < 0.5) ? (1 - (0.5 * Math.pow(2 * p,steep))) : (0.5 * Math.pow(2 * (1 - p),steep)));
  }
  return Number(definition.bonus) * remaining;
}

// statstrade-web.feature.reputation.curve-math/customState [12] 
export function customState(definition){
  let d = definition || {"type":"linear","bonus":0.2,"coefficients":{}};
  return {
    "type":d.type,
    "bonus_percent":String(100 * Number(d.bonus)),
    "bias":String((d.coefficients && d.coefficients.bias) || 1),
    "steep":String((d.coefficients && d.coefficients.steep) || 1)
  };
}

// statstrade-web.feature.reputation.curve-math/previewCustom [15] 
export function previewCustom(state,limits){
  let maxBonus = Number((limits && limits.max_bonus) || 1);
  let minShape = Number((limits && limits.min_shape) || 0.1);
  let maxShape = Number((limits && limits.max_shape) || 10);
  if(!["linear","power","smoothstep","cosine","sigmoid"].includes(state.type)){
    return {"error":"Choose a supported curve shape."};
  }
  let bonus = Number(state.bonus_percent) / 100;
  if((String(state.bonus_percent || "").trim() == "") || !Number.isFinite(bonus) || (bonus < 0) || (bonus > maxBonus)){
    return {
      "error":"Enter a maximum bonus between 0 and " + (maxBonus * 100) + "%."
    };
  }
  let coefficients = {};
  ["bias","steep"].forEach(function (key){
    let needed = (key == "bias") ? ["power","smoothstep","cosine"].includes(state.type) : ["smoothstep","cosine","sigmoid"].includes(state.type);
    if(needed){
      coefficients[key] = Number(state[key]);
    }
  });
  if(Object.keys(coefficients).some(function (key){
    let value = coefficients[key];
    return (String(state[key] || "").trim() == "") || !Number.isFinite(value) || (value < minShape) || (value > maxShape);
  })){
    return {
      "error":"Enter shape values between " + minShape + " and " + maxShape + "."
    };
  }
  let definition = {"type":state.type,"bonus":bonus,"coefficients":coefficients};
  let samples = Array.from({"length":21},function (_,index){
    let progress = index / 20;
    return {"progress":progress,"bonus":bonusAt(definition,progress)};
  });
  return {"definition":definition,"samples":samples};
}

// statstrade-web.feature.reputation.curve-math/curveKey [33] 
export function curveKey(definition){
  let d = definition || {};
  let coeff = d.coefficients || {};
  return JSON.stringify([
    d.type,
    Number(d.bonus),
    ["power","smoothstep","cosine"].includes(d.type) ? Number(coeff.bias || 1) : null,
    ["smoothstep","cosine","sigmoid"].includes(d.type) ? Number(coeff.steep || 1) : null
  ]);
}