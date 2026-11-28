import {
  ChecklistItem,
  JourneyType,
  RiskLevel,
  TravelAdvisorResult,
  VehicleType,
} from '../types/weather';
import { CompleteWeatherPayload } from './weatherService';

export interface GenerateAdvisorParams {
  vehicleType: VehicleType;
  originPayload: CompleteWeatherPayload;
  destPayload: CompleteWeatherPayload;
  departureTime: string;
  journeyType: JourneyType;
  equipment: string[];
}

export function generatePreTripChecklist(
  vehicle: VehicleType,
  journeyType: JourneyType,
  maxRainProb: number,
  minVisibility: number,
  maxWindGust: number,
  minTemp: number,
  userEquipment: string[]
): ChecklistItem[] {
  const list: ChecklistItem[] = [];

  // Vehicle specific items
  switch (vehicle) {
    case 'motorcycle':
      list.push({ id: 'mc_tyre', label: 'Tyre tread depth & cold pressure check', checked: false, category: 'vehicle' });
      list.push({ id: 'mc_brakes', label: 'Front & rear brake pad wear and fluid level', checked: false, category: 'vehicle' });
      list.push({ id: 'mc_chain', label: 'Drive chain slack & lubrication', checked: false, category: 'vehicle' });
      list.push({ id: 'mc_helmet', label: 'Clean helmet visor with anti-fog treatment / Pinlock', checked: false, category: 'gear' });
      if (maxRainProb > 30) {
        list.push({ id: 'mc_raincoat', label: 'High-visibility waterproof riding jacket & pants', checked: userEquipment.includes('rain_gear'), category: 'gear' });
        list.push({ id: 'mc_boots', label: 'Waterproof riding boots & spare dry socks', checked: false, category: 'gear' });
        list.push({ id: 'mc_mobile_bag', label: 'Waterproof mobile pouch / dry bag for electronics', checked: false, category: 'safety' });
      }
      if (minTemp < 10) {
        list.push({ id: 'mc_winter_gloves', label: 'Thermal windproof riding gloves', checked: false, category: 'gear' });
      }
      break;

    case 'bicycle':
      list.push({ id: 'bi_lights', label: 'High-lumen front headlight & flashing rear red light', checked: false, category: 'safety' });
      list.push({ id: 'bi_brakes', label: 'Brake pads alignment and cable tension', checked: false, category: 'vehicle' });
      list.push({ id: 'bi_helmet', label: 'Fitted bicycle helmet with reflective stickers', checked: false, category: 'gear' });
      list.push({ id: 'bi_pump', label: 'Mini hand pump & spare inner tube/patch kit', checked: userEquipment.includes('puncture_kit'), category: 'vehicle' });
      if (maxRainProb > 25) {
        list.push({ id: 'bi_fenders', label: 'Mudguards / fenders secure to prevent spray', checked: false, category: 'vehicle' });
        list.push({ id: 'bi_poncho', label: 'Breathable cycling rain cape or poncho', checked: userEquipment.includes('rain_gear'), category: 'gear' });
      }
      break;

    case 'car':
      list.push({ id: 'car_wipers', label: 'Inspect wiper rubber blades for streaking & tears', checked: false, category: 'vehicle' });
      list.push({ id: 'car_fluid', label: 'Top up windscreen washer reservoir with surfactant', checked: false, category: 'vehicle' });
      list.push({ id: 'car_lights', label: 'Test low beams, high beams, indicators & hazard flashers', checked: false, category: 'vehicle' });
      list.push({ id: 'car_tyres', label: 'Check 4 road tyres + spare tyre pressure & tread (>3mm)', checked: false, category: 'vehicle' });
      if (minTemp <= 3) {
        list.push({ id: 'car_coolant', label: 'Antifreeze concentration & battery terminal voltage', checked: false, category: 'vehicle' });
        list.push({ id: 'car_chains', label: 'Snow chains stored in boot (if entering alpine zones)', checked: userEquipment.includes('snow_chains'), category: 'gear' });
      }
      if (minVisibility < 2000) {
        list.push({ id: 'car_foglights', label: 'Front & rear fog light functionality check', checked: userEquipment.includes('fog_lights'), category: 'safety' });
      }
      break;

    case 'suv':
      list.push({ id: 'suv_tyres', label: 'All-Terrain tyre pressure and spare carrier latch', checked: false, category: 'vehicle' });
      list.push({ id: 'suv_4wd', label: 'Verify 4WD / AWD low-range selector operation', checked: false, category: 'vehicle' });
      list.push({ id: 'suv_wipers', label: 'Windscreen wipers and rear window defogger grid', checked: false, category: 'vehicle' });
      if (journeyType === 'mountain') {
        list.push({ id: 'suv_tow', label: 'Tow strap & kinetic recovery rope packed', checked: false, category: 'safety' });
        list.push({ id: 'suv_torch', label: 'High-intensity LED work torch & spare batteries', checked: false, category: 'gear' });
      }
      break;

    case 'auto_rickshaw':
      list.push({ id: 'auto_flaps', label: 'Fasten side monsoon rain curtains & check eyelets', checked: false, category: 'vehicle' });
      list.push({ id: 'auto_wiper', label: 'Single wiper motor and blade sweep test', checked: false, category: 'vehicle' });
      list.push({ id: 'auto_tyre', label: 'Check rear dual tyre pressures and front wheel alignment', checked: false, category: 'vehicle' });
      list.push({ id: 'auto_tool', label: 'Spark plug spanner, spare fuse & accelerator cable', checked: false, category: 'safety' });
      break;

    case 'bus':
    case 'truck':
      list.push({ id: 'heavy_air', label: 'Drain moisture valves from air brake storage tanks', checked: false, category: 'vehicle' });
      list.push({ id: 'heavy_cargo', label: 'Inspect tarpaulin tie-downs and ratchet lashing belts', checked: false, category: 'safety' });
      list.push({ id: 'heavy_reflectors', label: 'Clean rear reflective conspicuity stripes and lamps', checked: false, category: 'vehicle' });
      list.push({ id: 'heavy_triangle', label: 'Carry two standard reflective breakdown warning triangles', checked: false, category: 'safety' });
      if (maxWindGust > 40) {
        list.push({ id: 'heavy_wind', label: 'Check side curtain tension against crosswind uplift', checked: false, category: 'safety' });
      }
      break;
  }

  // Universal Safety & Journey Items
  list.push({ id: 'gen_phone', label: 'Smartphone charged with offline route maps cached', checked: false, category: 'documents' });
  list.push({ id: 'gen_water', label: 'Hydration bottle & emergency snack reserves', checked: userEquipment.includes('water'), category: 'gear' });
  list.push({ id: 'gen_firstaid', label: 'Basic first aid kit with antiseptic & bandage', checked: userEquipment.includes('first_aid'), category: 'safety' });
  list.push({ id: 'gen_alerts', label: 'Reviewed regional IMD weather warning bulletins', checked: true, category: 'safety' });

  return list;
}

export async function requestSmartTravelAdvice(
  params: GenerateAdvisorParams
): Promise<TravelAdvisorResult> {
  const { vehicleType, originPayload, destPayload, departureTime, journeyType, equipment } = params;

  const originWeather = {
    temp: originPayload.current.temp,
    condition: originPayload.current.condition,
    rainProb: originPayload.hourly[0]?.rain_prob || 0,
    windSpeed: originPayload.current.wind_speed,
    windGust: originPayload.current.wind_gusts,
    visibility: originPayload.current.visibility,
  };

  const destWeather = {
    temp: destPayload.current.temp,
    condition: destPayload.current.condition,
    rainProb: destPayload.hourly[3]?.rain_prob || destPayload.daily[0]?.rain_prob || 0,
    windSpeed: destPayload.current.wind_speed,
    windGust: destPayload.current.wind_gusts,
    visibility: destPayload.current.visibility,
  };

  const alertTitles = [
    ...originPayload.alerts.map((a) => `${originPayload.location.name}: ${a.title}`),
    ...destPayload.alerts.map((a) => `${destPayload.location.name}: ${a.title}`),
  ];

  // Build a timeline around departure time
  const timeline: TravelAdvisorResult['timeline'] = [];
  const hoursToInclude = Math.min(6, Math.min(originPayload.hourly.length, destPayload.hourly.length));
  for (let i = 0; i < hoursToInclude; i++) {
    const oH = originPayload.hourly[i];
    const dH = destPayload.hourly[i];
    if (oH && dH) {
      const timeLabel = new Date(oH.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      timeline.push({
        time: timeLabel,
        originTemp: oH.temp,
        destTemp: dH.temp,
        rainProb: Math.max(oH.rain_prob, dH.rain_prob),
        condition: oH.rain_prob > dH.rain_prob ? oH.condition : dH.condition,
        windSpeed: Math.max(oH.wind_speed, dH.wind_speed),
      });
    }
  }

  // Pre-generate checklist
  const maxRain = Math.max(originWeather.rainProb, destWeather.rainProb);
  const minVis = Math.min(originWeather.visibility, destWeather.visibility);
  const maxWind = Math.max(originWeather.windGust, destWeather.windGust);
  const minTemp = Math.min(originWeather.temp, destWeather.temp);

  const checklist = generatePreTripChecklist(
    vehicleType,
    journeyType,
    maxRain,
    minVis,
    maxWind,
    minTemp,
    equipment
  );

  try {
    const res = await fetch('/api/gemini/travel-advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vehicleType,
        journey: {
          originName: originPayload.location.name,
          destName: destPayload.location.name,
          departureTime,
          journeyType,
        },
        originWeather,
        destWeather,
        alerts: alertTitles,
        equipment,
      }),
    });

    if (!res.ok) {
      throw new Error(`Advisor API error ${res.status}`);
    }

    const aiData = await res.json();

    return {
      vehicleType,
      journey: {
        originName: originPayload.location.name,
        destName: destPayload.location.name,
        departureTime,
        journeyType,
        equipment,
      },
      riskLevel: aiData.riskLevel || 'Information',
      riskSummary: aiData.riskSummary || 'Favorable journey forecast with routine precautions.',
      expectedConditions: aiData.expectedConditions || 'Moderate temperatures and steady road conditions.',
      vehicleImpact: aiData.vehicleImpact || 'Standard handling performance for your selected vehicle.',
      preparationAdvice: Array.isArray(aiData.preparationAdvice) ? aiData.preparationAdvice : [],
      onRoadPrecautions: Array.isArray(aiData.onRoadPrecautions) ? aiData.onRoadPrecautions : [],
      recommendedAction: aiData.recommendedAction || 'Proceed with standard journey schedule.',
      checklist,
      originWeather,
      destWeather,
      timeline,
      isAiGenerated: Boolean(aiData.isAiGenerated),
      dataSource: aiData.dataSource || 'IMD & Open-Meteo Road Meteorology Engine',
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch (err) {
    console.warn('Using client-side travel advisory synthesis:', err);

    let riskLevel: RiskLevel = 'Information';
    if (maxRain > 70 || maxWind > 50 || minVis < 1000 || alertTitles.length > 0) {
      riskLevel = 'High Risk';
    } else if (maxRain > 35 || maxWind > 35 || minVis < 3000 || journeyType === 'mountain') {
      riskLevel = 'Caution';
    }

    return {
      vehicleType,
      journey: {
        originName: originPayload.location.name,
        destName: destPayload.location.name,
        departureTime,
        journeyType,
        equipment,
      },
      riskLevel,
      riskSummary:
        riskLevel === 'High Risk'
          ? `Severe weather warnings along the corridor between ${originPayload.location.name} and ${destPayload.location.name}. Heightened risk for ${vehicleType}.`
          : riskLevel === 'Caution'
          ? `Advisory alert: wet asphalt and moderate wind buffeting forecast along your route.`
          : `Clear travel corridor with stable atmospheric readings between ${originPayload.location.name} and ${destPayload.location.name}.`,
      expectedConditions: `Leaving ${originPayload.location.name} (${originWeather.temp}°C, ${originWeather.condition}) to ${destPayload.location.name} (${destWeather.temp}°C, ${destWeather.condition}). Max rain probability: ${maxRain}%. Peak wind: ${maxWind} km/h.`,
      vehicleImpact: `For a ${vehicleType.replace('_', ' ')}, expect ${
        maxRain > 40 ? 'reduced braking traction and tyre hydroplaning risks' : 'routine handling characteristics'
      }. Keep speed controlled.`,
      preparationAdvice: [
        'Inspect tyre pressures (cold psi) and ensure tread depth exceeds 3mm.',
        'Verify front headlight low beam and brake lamp operation.',
        'Pack high-visibility rain gear or emergency roadside assistance number.',
        'Review live IMD regional alerts before turning ignition.',
      ],
      onRoadPrecautions: [
        'Increase trailing distance to at least 4 seconds behind front vehicles.',
        'Avoid abrupt acceleration or hard cornering on freshly wetted asphalt.',
        'Use low-beam headlights during rain or misty conditions.',
        'Never attempt to cross flooded causeways or underpasses with standing water.',
      ],
      recommendedAction:
        riskLevel === 'High Risk'
          ? 'Postpone non-essential travel or wait for storm front to clear.'
          : riskLevel === 'Caution'
          ? 'Add 20 minutes buffer time and drive with heightened vigilance.'
          : 'Proceed with normal scheduled departure.',
      checklist,
      originWeather,
      destWeather,
      timeline,
      isAiGenerated: false,
      dataSource: 'MausamMate Local Safety Engine & Open-Meteo',
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}
