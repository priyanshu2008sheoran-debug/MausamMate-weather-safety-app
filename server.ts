import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize Gemini SDK with User-Agent telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Helper for Rule-Based Advisor Fallback (ensures reliability when offline / no key)
function generateRuleBasedAdvisor({
  vehicleType,
  journey,
  originWeather,
  destWeather,
  alerts,
}: any) {
  const maxRain = Math.max(originWeather?.rainProb || 0, destWeather?.rainProb || 0);
  const maxWind = Math.max(originWeather?.windSpeed || 0, destWeather?.windSpeed || 0);
  const minVis = Math.min(originWeather?.visibility ?? 10000, destWeather?.visibility ?? 10000);
  const minTemp = Math.min(originWeather?.temp ?? 25, destWeather?.temp ?? 25);
  const maxTemp = Math.max(originWeather?.temp ?? 25, destWeather?.temp ?? 25);
  const isMountain = journey?.journeyType === 'mountain';

  let riskLevel: 'Information' | 'Caution' | 'High Risk' = 'Information';
  if (maxRain > 70 || maxWind > 55 || minVis < 1000 || minTemp < 0 || alerts?.length > 0) {
    riskLevel = 'High Risk';
  } else if (maxRain > 35 || maxWind > 35 || minVis < 3000 || minTemp < 6 || maxTemp > 39 || isMountain) {
    riskLevel = 'Caution';
  }

  const prep: string[] = [];
  const road: string[] = [];
  let vehicleImpact = '';

  switch (vehicleType) {
    case 'motorcycle':
      vehicleImpact = `Two-wheelers face significant exposure to wet road surfaces (reducing tyre grip by 40%), crosswinds, and helmet visor fogging.`;
      if (maxRain > 30) {
        prep.push('Pack high-visibility waterproof riding jacket and pants.');
        prep.push('Treat helmet visor with anti-fog spray or verify Pinlock seal.');
        road.push('Avoid painted road markings and metal utility covers which become slippery as ice.');
        road.push('Increase following distance to at least 4 seconds.');
      }
      if (maxWind > 30) {
        prep.push('Secure loose luggage tightly to avoid wind drag.');
        road.push('Anticipate sudden crosswind buffeting on highway flyovers and open bridges.');
      }
      if (maxTemp > 36) {
        prep.push('Carry electrolyte solution or minimum 1.5L drinking water.');
        road.push('Take rest pauses in shaded fuel stops every 45-60 minutes.');
      }
      break;

    case 'bicycle':
      vehicleImpact = `Unprotected rider with rim/disc brake exposure to water, reduced grip, and severe crosswind drift vulnerability.`;
      prep.push('Inspect front and rear high-candela flashing lights.');
      prep.push('Wear bright neon windproof/waterproof breathable outer layer.');
      road.push('Feather brakes early; wet rims require twice the stopping distance.');
      road.push('Avoid waterlogged curbs where hidden potholes and debris accumulate.');
      if (maxRain > 60) {
        road.push('Consider postponing cycling journey during peak downpour.');
      }
      break;

    case 'car':
      vehicleImpact = `Enclosed passenger vehicle susceptible to hydroplaning at speeds over 60 km/h, reduced windscreen visibility, and misty windshield.`;
      if (minVis < 3000) {
        prep.push('Ensure wiper blades wipe clean with washer fluid topped up with windshield surfactant.');
        prep.push('Check that low-beam headlights and front/rear fog lamps function.');
        road.push('Never turn on hazard lights while in motion—use low beams so trailing traffic gauges your lane correctly.');
        road.push('Maintain gentle deceleration and avoid hard braking in water pools.');
      }
      if (minTemp < 4) {
        prep.push('Verify coolant anti-freeze concentration and battery cranking voltage.');
        prep.push('Carry emergency jumper cables and warm cabin blanket.');
        road.push('Watch for black ice on elevated bridges and shady mountain hairpin curves.');
      }
      break;

    case 'suv':
      vehicleImpact = `Higher ground clearance offers protection against mild waterlogging, but high center of gravity increases crosswind roll susceptibility.`;
      prep.push('Check all-terrain tyre pressures (cold reading) before embarking.');
      if (isMountain) {
        prep.push('Check 4WD/AWD high-low mode engagement before steep climbs.');
        road.push('Use low transmission gears (engine braking) on descents to prevent brake rotor glazing.');
      }
      road.push('Reduce highway cruising speed by 15-20 km/h during heavy rainfall to mitigate hydroplaning.');
      break;

    case 'auto_rickshaw':
      vehicleImpact = `Lightweight three-wheeled chassis prone to lateral instability under strong wind gusts and open-cabin rainwater ingress.`;
      prep.push('Fasten side weather flaps/curtains securely before starting.');
      prep.push('Check tyre tread on all three wheels and ensure spare tyre is inflated.');
      road.push('Avoid flooded underpasses—water exceeding hub height stalls low-slung engine intakes.');
      road.push('Reduce speed drastically on sharp turns during wet conditions.');
      break;

    case 'bus':
    case 'truck':
      vehicleImpact = `High-profile vehicle acts as a wind sail; massive gross weight significantly extends stopping distance on slick or downhill asphalt.`;
      prep.push('Inspect dual-circuit air brake lines and drain moisture from air reservoir tanks.');
      prep.push('Verify cargo lashings, tarp tie-downs, and rear reflective conspicuity tape.');
      road.push('Drop speed on open expressways and viaducts where sudden crosswinds occur.');
      road.push('Keep headlights on low beam even during daytime fog or heavy rain squalls.');
      break;

    default:
      vehicleImpact = `General road vehicle facing reduced traction, lowered visibility, and wet pavement friction reduction.`;
      prep.push('Perform pre-trip tyre pressure, tread depth, and light inspection.');
      road.push('Maintain generous buffer zones with leading vehicles.');
  }

  if (prep.length === 0) {
    prep.push('Standard tyre pressure and fuel/charge check.');
    prep.push('Check mobile phone battery and carry an in-car charging cable.');
  }
  if (road.length === 0) {
    road.push('Maintain posted speed limits and stay alert to changing road conditions.');
    road.push('Keep safe distance from preceding vehicles.');
  }

  const expectedConditions = `Departing ${journey?.originName || 'origin'} (${originWeather?.condition || 'Fair'}, ~${originWeather?.temp || 26}°C) heading to ${journey?.destName || 'destination'} (${destWeather?.condition || 'Fair'}, ~${destWeather?.temp || 25}°C). Precipitation chance: up to ${maxRain}%. Wind gusts: ~${maxWind} km/h. Minimum visibility: ${minVis < 1000 ? `${minVis}m (Dense fog)` : minVis < 4000 ? `${minVis}m (Misty)` : 'Good (>10km)'}.`;

  const riskSummary =
    riskLevel === 'High Risk'
      ? `Severe conditions detected along your ${journey?.journeyType || 'commute'} route. Extreme caution required for your ${vehicleType.replace('_', ' ')}.`
      : riskLevel === 'Caution'
      ? `Moderate weather alerts (rain/wind/visibility) apply. Follow proactive vehicle preparations before departing.`
      : `Generally favorable travel conditions expected for your ${vehicleType.replace('_', ' ')}. Normal road vigilance applies.`;

  const recommendedAction =
    riskLevel === 'High Risk'
      ? 'Consider delaying departure until peak storm/fog clears; if travel is essential, adhere strictly to safety checklist.'
      : riskLevel === 'Caution'
      ? 'Allow 20-30% extra transit time and equip recommended weather gear.'
      : 'Proceed with standard journey schedule and regular defensive driving.';

  return {
    riskLevel,
    riskSummary,
    expectedConditions,
    vehicleImpact,
    preparationAdvice: prep,
    onRoadPrecautions: road,
    recommendedAction,
    dataSource: 'Open-Meteo & IMD Safety Standard Guidelines',
  };
}

// Smart Travel Advisor Gemini Endpoint
app.post('/api/gemini/travel-advisor', async (req, res) => {
  const { vehicleType, journey, originWeather, destWeather, alerts, equipment } = req.body;

  // If no Gemini API key configured, use comprehensive rule-based fallback
  if (!ai) {
    const fallback = generateRuleBasedAdvisor({ vehicleType, journey, originWeather, destWeather, alerts });
    return res.json({
      ...fallback,
      isAiGenerated: false,
      modelNote: 'Generated via MausamMate Rule-Based Weather & Safety Engine',
    });
  }

  try {
    const prompt = `You are MausamMate's Expert Smart Travel Advisor.
Provide comprehensive, objective, safety-first travel weather advice tailored specifically to this vehicle and real forecast data.

JOURNEY CONTEXT:
- Vehicle: ${vehicleType}
- Starting Location: ${journey?.originName} (Current: ${originWeather?.temp}°C, Condition: ${originWeather?.condition}, Rain: ${originWeather?.rainProb}%, Wind: ${originWeather?.windSpeed} km/h, Gusts: ${originWeather?.windGust} km/h, Visibility: ${originWeather?.visibility}m)
- Destination: ${journey?.destName} (Expected: ${destWeather?.temp}°C, Condition: ${destWeather?.condition}, Rain: ${destWeather?.rainProb}%, Wind: ${destWeather?.windSpeed} km/h, Visibility: ${destWeather?.visibility}m)
- Departure Time: ${journey?.departureTime}
- Journey Terrain: ${journey?.journeyType}
- User's Available Equipment: ${Array.isArray(equipment) ? equipment.join(', ') : 'Standard equipment'}
- Active Weather Warnings: ${alerts?.length ? alerts.join('; ') : 'No active severe weather warnings'}

CRITICAL RULES:
1. Ground all reasoning in the provided forecast numbers. Never invent numbers, road accidents, or fake traffic jams.
2. Never guarantee 100% safety. Always frame advice as risk mitigation.
3. Address the unique dynamics of the "${vehicleType}" under these conditions (e.g., 2-wheelers lean angle & traction loss; high-profile vehicles wind resistance; car hydroplaning; defogging; braking distances).

Respond ONLY with a valid JSON object matching this structure (no markdown formatting around it, or cleanly parseable JSON):
{
  "riskLevel": "Information" | "Caution" | "High Risk",
  "riskSummary": "1-2 sentence executive assessment",
  "expectedConditions": "Summary of expected weather en route",
  "vehicleImpact": "Specific technical impacts on this vehicle type (braking, traction, visibility, stability, passenger comfort)",
  "preparationAdvice": ["step 1", "step 2", "step 3", "step 4"],
  "onRoadPrecautions": ["precaution 1", "precaution 2", "precaution 3", "precaution 4"],
  "recommendedAction": "Actionable advice on departure timing or speed"
}`;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout (5s limit)')), 5000)
    );

    const response = (await Promise.race([
      ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      }),
      timeoutPromise,
    ])) as any;

    const rawText = response.text || '';
    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // Clean possible markdown wrapper
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    return res.json({
      ...parsed,
      isAiGenerated: true,
      dataSource: 'IMD & Open-Meteo Forecast Grounded Gemini 3.8 Flash',
    });
  } catch (err: any) {
    console.error('Gemini Travel Advisor Error:', err);
    // Graceful fallback to rule-based engine on any error
    const fallback = generateRuleBasedAdvisor({ vehicleType, journey, originWeather, destWeather, alerts });
    return res.json({
      ...fallback,
      isAiGenerated: false,
      modelNote: 'Fallback: Real-time Rule-Based Safety Engine (API error recovery)',
    });
  }
});

// Gemini Assistant Conversational Endpoint
app.post('/api/gemini/assistant', async (req, res) => {
  const { message, history, location, currentWeather, hourlySummary, userProfile } = req.body;

  if (!ai) {
    return res.json({
      reply: `I'm MausamMate Assistant! Based on current conditions in ${location || 'your location'} (${currentWeather?.temp ?? '--'}°C, ${currentWeather?.condition ?? 'Fair'}, Rain prob: ${currentWeather?.precipitation_probability ?? 0}%, Wind: ${currentWeather?.wind_speed ?? 0} km/h):
${message?.toLowerCase().includes('rain') ? 'Carry a reliable raincoat or umbrella if stepping out, as rain chances fluctuate.' : ''}
${message?.toLowerCase().includes('ride') || message?.toLowerCase().includes('bike') ? 'Check your tyre grip, ensure your visor is clear, and keep a generous stopping distance.' : ''}
${message?.toLowerCase().includes('exercise') || message?.toLowerCase().includes('run') ? 'Early mornings and late evenings offer the most comfortable temperature and UV profile.' : ''}
Feel free to ask about commute safety, packing suggestions, or hourly shifts!`,
      isAiGenerated: false,
    });
  }

  try {
    const systemPrompt = `You are MausamMate, an intelligent, empathetic, and safety-conscious meteorologist and travel assistant for India and global users.
CURRENT CONTEXT:
- Location: ${location || 'Unknown'}
- Active User Profile: ${userProfile || 'General Commuter'}
- Current Weather: Temp ${currentWeather?.temp}°C, Feels like ${currentWeather?.feels_like}°C, Condition: ${currentWeather?.condition}, Rain Prob: ${currentWeather?.precipitation_probability}%, Wind: ${currentWeather?.wind_speed} km/h, Humidity: ${currentWeather?.humidity}%, UV Index: ${currentWeather?.uv_index ?? 'N/A'}.
- Hourly Outlook: ${hourlySummary || 'Standard diurnal trend'}

GUIDELINES:
1. Always base statements on the factual weather data provided above. Never invent fake weather warnings or measurements.
2. Keep replies conversational, concise, and actionable (2-4 paragraphs or crisp bullet points).
3. If asked about safety or travel, tailor to their profile and advise practical precautions without guaranteeing 100% safety.
4. If a measurement is missing, honestly acknowledge that live telemetry is not returned for that specific sensor.`;

    // Construct conversation
    const prompt = `${systemPrompt}\n\nUser Question: ${message}`;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini Assistant timeout (5s limit)')), 5000)
    );

    const response = (await Promise.race([
      ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      }),
      timeoutPromise,
    ])) as any;

    return res.json({
      reply: response.text,
      isAiGenerated: true,
    });
  } catch (err: any) {
    console.error('Gemini Assistant Error:', err);
    return res.json({
      reply: `Based on verified weather in ${location || 'your area'}: Current temperature is ${currentWeather?.temp ?? '--'}°C with ${currentWeather?.condition ?? 'Fair'} conditions, humidity at ${currentWeather?.humidity ?? '--'}%, and wind at ${currentWeather?.wind_speed ?? 0} km/h (rain probability ~${currentWeather?.precipitation_probability ?? 0}%).
For safe transit, prioritize visibility and safe stopping distance. Feel free to use the Smart Travel Advisor for vehicle-tailored checklists!`,
      isAiGenerated: false,
      fallbackNote: 'Factual meteorological guidance engine (active recovery)',
    });
  }
});

// Vite middleware in dev or static files in production
if (!isProd) {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MausamMate server running on http://0.0.0.0:${PORT}`);
});
