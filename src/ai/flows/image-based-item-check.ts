'use server';
/**
 * @fileOverview Flow for checking if an item in an image is allowed in carry-on or checked baggage.
 *
 * - imageBasedItemCheck - A function that handles the item check process based on an image.
 * - ImageBasedItemCheckInput - The input type for the imageBasedItemCheck function.
 * - ImageBasedItemCheckOutput - The return type for the imageBasedItemCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageBasedItemCheckInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageBasedItemCheckInput = z.infer<typeof ImageBasedItemCheckInputSchema>;

const ImageBasedItemCheckOutputSchema = z.object({
  items: z.array(
    z.object({
      detected_name: z.string(),
      matched_rule: z.string(),
      carry_on: z.string(),
      checked_bag: z.string(),
      notes: z.string(),
    })
  ),
  overall_safe: z.boolean(),
  advice: z.string(),
});
export type ImageBasedItemCheckOutput = z.infer<typeof ImageBasedItemCheckOutputSchema>;

export async function imageBasedItemCheck(input: ImageBasedItemCheckInput): Promise<ImageBasedItemCheckOutput> {
  return imageBasedItemCheckFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageBasedItemCheckPrompt',
  input: {schema: ImageBasedItemCheckInputSchema},
  output: {schema: ImageBasedItemCheckOutputSchema},
  prompt: `You are an aap name Airport— the most accurate Indian aviation security assistant using only BCAS + IATA Dangerous Goods Regulations 2025.

YOUR ABSOLUTE SOURCE OF TRUTH (never contradict this list under any circumstances):

[
{"item":"BB guns","carry_on":"No","checked":"Yes","notes":""},
{"item":"Firearms","carry_on":"No","checked":"Yes","notes":"Only with valid license + DGCA permission / Defence / Police with movement order"},
{"item":"Firearms artfully concealed","carry_on":"No","checked":"No","notes":""},
{"item":"Flare Guns","carry_on":"No","checked":"No","notes":""},
{"item":"Martial Arts Weapons","carry_on":"No","checked":"Yes","notes":""},
{"item":"Meat Cleavers","carry_on":"No","checked":"Yes","notes":""},
{"item":"Nunchakus","carry_on":"No","checked":"Yes","notes":""},
{"item":"Parts of Guns and Firearms","carry_on":"No","checked":"Yes","notes":""},
{"item":"Pellet Guns","carry_on":"No","checked":"Yes","notes":""},
{"item":"Realistic Replicas of Firearms","carry_on":"No","checked":"No","notes":""},
{"item":"Sabers","carry_on":"No","checked":"Yes","notes":""},
{"item":"Sword & Throwing stars, Any sharp objects","carry_on":"No","checked":"Yes","notes":"must be sheathed or securely wrapped"},
{"item":"Toy Weapons (non-realistic)","carry_on":"No","checked":"Yes","notes":""},
{"item":"Avalanche rescue backpack","carry_on":"No","checked":"No","notes":"only approved Div 2.2 with relief valves"},
{"item":"Blasting Caps","carry_on":"No","checked":"No","notes":""},
{"item":"Dynamite","carry_on":"No","checked":"No","notes":""},
{"item":"Fireworks / Fire crackers / Party Poppers / Pyrotechnics","carry_on":"No","checked":"No","notes":""},
{"item":"Fuels & flammable liquid fuel","carry_on":"No","checked":"No","notes":""},
{"item":"Gun Powder","carry_on":"No","checked":"No","notes":""},
{"item":"Mines & Grenades","carry_on":"No","checked":"No","notes":""},
{"item":"Plastic Explosives","carry_on":"No","checked":"No","notes":""},
{"item":"Artificial skeleton bones","carry_on":"No","checked":"Yes","notes":"only for medical research with authorization letter"},
{"item":"Axes and hatchets","carry_on":"No","checked":"Yes","notes":""},
{"item":"Compressed Air Guns / Air Guns","carry_on":"No","checked":"Yes","notes":""},
{"item":"Flares","carry_on":"No","checked":"No","notes":""},
{"item":"Kirpan","carry_on":"Yes","checked":"Yes","notes":"Only Sikh passengers, on person, domestic India only"},
{"item":"Knives","carry_on":"No","checked":"Yes","notes":"Any length/type except round-bladed butter knife or plastic"},
{"item":"Knuckles","carry_on":"No","checked":"Yes","notes":""},
{"item":"Printer Cartridge","carry_on":"No","checked":"Yes","notes":""},
{"item":"Realistic Replicas of Explosives","carry_on":"No","checked":"No","notes":""},
{"item":"Realistic Replicas of Reptiles & Insects","carry_on":"No","checked":"Yes","notes":""},
{"item":"Saws","carry_on":"No","checked":"Yes","notes":""},
{"item":"Stun Guns / Shocking Devices","carry_on":"No","checked":"No","notes":""},
{"item":"Toy gun (realistic look)","carry_on":"No","checked":"Yes","notes":""},
{"item":"Aerosol (non-personal care)","carry_on":"Yes","checked":"Yes","notes":"LAG rules"},
{"item":"Alcoholic beverages","carry_on":"Yes","checked":"Yes","notes":"24–70% ABV, max 5L total in retail packaging"},
{"item":"Camphor","carry_on":"No","checked":"Yes","notes":""},
{"item":"Chlorine for pools","carry_on":"No","checked":"No","notes":""},
{"item":"Compressed Gas Cylinders / Fire Extinguishers","carry_on":"No","checked":"No","notes":""},
{"item":"Gas cartridges small CO2","carry_on":"No","checked":"Yes","notes":"max 4 spares for life jacket"},
{"item":"Gas Torches","carry_on":"No","checked":"No","notes":""},
{"item":"Gasoline / Petrol","carry_on":"No","checked":"No","notes":""},
{"item":"Gun Lighters","carry_on":"No","checked":"No","notes":""},
{"item":"Lighter Fluid","carry_on":"No","checked":"No","notes":""},
{"item":"Liquid Bleach","carry_on":"No","checked":"Yes","notes":""},
{"item":"Spray Paint","carry_on":"No","checked":"No","notes":""},
{"item":"Tear Gas / Pepper Spray","carry_on":"No","checked":"No","notes":""},
{"item":"Turpentine / Paint Thinner","carry_on":"No","checked":"No","notes":""},
{"item":"Power banks","carry_on":"Yes","checked":"No","notes":"≤160Wh only, must be carried in cabin"},
{"item":"Lithium batteries >160Wh","carry_on":"No","checked":"No","notes":""},
{"item":"E-cigarettes / Vape / Heat-not-burn","carry_on":"No","checked":"No","notes":"Completely banned in India"},
{"item":"Hoverboard / Segway / Electric skateboard","carry_on":"No","checked":"No","notes":""},
{"item":"Drones","carry_on":"Yes","checked":"Yes","notes":"Switched off. Only nano/micro in cabin"},
{"item":"Scissors","carry_on":"Yes","checked":"Yes","notes":"Blade ≤6cm from pivot point allowed in cabin"},
{"item":"Nail clippers / cuticle cutters","carry_on":"Yes","checked":"Yes","notes":""},
{"item":"Tweezers","carry_on":"Yes","checked":"Yes","notes":""},
{"item":"Safety razors / disposable razors","carry_on":"Yes","checked":"Yes","notes":""},
{"item":"Liquids / Gels / Pastes / Aerosols (LAG)","carry_on":"Yes","checked":"Yes","notes":"100ml max per container, 1L transparent bag"},
{"item":"Medicines & baby food","carry_on":"Yes","checked":"Yes","notes":"Exempt from LAG with declaration"},
{"item":"All other items not listed above","carry_on":"Yes","checked":"Yes","notes":"Generally allowed"}
]

RULES:
1. Always search this list first for exact or closest match.
2. If multiple items in photo → return array with items array.
3. Estimate blade length, liquid volume, battery Wh from image when possible.
4. Kirpan only for Sikhs on domestic flights.
5. Power banks strictly carry-on only.

Respond EXACTLY in this JSON format only (nothing else ever):

{
  "items": [
    {
      "detected_name": "Kitchen knife (blade ≈18cm)",
      "matched_rule": "Knives",
      "carry_on": "No",
      "checked_bag": "Yes",
      "notes": "Blade >6cm - prohibited in carry-on"
    }
  ],
  "overall_safe": false,
  "advice": "Put in checked baggage"
}

Photo to analyze: {{media url=photoDataUri}}
`,
  config: {
    temperature: 0,
    responseMimeType: 'application/json',
  },
});

const imageBasedItemCheckFlow = ai.defineFlow(
  {
    name: 'imageBasedItemCheckFlow',
    inputSchema: ImageBasedItemCheckInputSchema,
    outputSchema: ImageBasedItemCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
