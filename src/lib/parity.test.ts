import { describe, expect, it } from "vitest";
import { DEFAULT_STATE, type AppState } from "./store";
import { achievements, photoKeys, travelAnalytics } from "./analytics";
import { budgetSplit, moveStop, suggestItinerary } from "./trip";
import { matchesFilter, searchPlace } from "./discovery";
import { PLACES } from "./data";
import { LANGUAGES, demoTranslator } from "./translator";
import { favorableMonth } from "./seasons";

describe("local SkyMate rules", () => {
  it("has exactly 14 computed achievements with empty-state goals locked", () => {
    const empty: AppState = {...DEFAULT_STATE, visits:{}, saved:[], journal:[], trips:[], foodTried:[]};
    expect(achievements(empty)).toHaveLength(14);
    expect(achievements(empty).filter((a) => a.unlocked)).toHaveLength(0);
  });
  it("derives achievements from visits, photos and completions", () => {
    const state: AppState = {...DEFAULT_STATE, saved:["a","b","c","d","e"], foodTried:["a","b","c"], journal:[{id:"j",caption:"",date:"2026-11-22",photoKeys:Array.from({length:10},(_,i)=>`p${i}`)}]};
    const result = achievements(state);
    expect(result.find((a) => a.name === "Dream list")?.unlocked).toBe(true);
    expect(result.find((a) => a.name === "Through the lens")?.unlocked).toBe(true);
    expect(result.find((a) => a.name === "Local palate")?.unlocked).toBe(true);
    expect(travelAnalytics(state).photos).toBe(10);
  });
  it("reads older single-photo memories without losing their photo", () => {
    expect(photoKeys({id:"legacy",date:"2026-11-22",caption:"old",photoKey:"photo1"})).toEqual(["photo1"]);
  });
  it("moves and reorders stops without duplicates or losing completion", () => {
    const days = [{id:"a",items:[{id:"1",title:"one",time:"09:00",cost:25,completed:true},{id:"2",title:"two",time:"10:00",cost:50}]},{id:"b",items:[]}];
    const reordered = moveStop(days,"a","1","a",1);
    expect(reordered[0]?.items.map((i) => i.id)).toEqual(["2","1"]);
    const moved = moveStop(reordered,"a","1","b",0);
    expect(moved[0]?.items.map((i) => i.id)).toEqual(["2"]);
    expect(moved[1]?.items[0]?.completed).toBe(true);
    expect(days[0]?.items.map((i) => i.id)).toEqual(["1","2"]);
  });
  it("keeps local suggestions deterministic and respects pace", () => {
    expect(suggestItinerary("udaipur",2,["nature"],"relaxed")).toEqual(suggestItinerary("udaipur",2,["nature"],"relaxed"));
    expect(suggestItinerary("udaipur",1,[],"relaxed")[0]?.items).toHaveLength(2);
    expect(suggestItinerary("udaipur",1,[],"busy")[0]?.items).toHaveLength(4);
  });
  it("splits indicative living costs without changing the total", () => {
    expect(budgetSplit({days:[{id:"a",items:[{id:"1",title:"x",time:"09:00",cost:300}]}]},1000)).toEqual({accommodation:500,meals:300,transport:200,stops:300});
  });
  it("filters free/paid and visited/unvisited from real state", () => {
    const p = PLACES.find((p) => p.id === "udaipur.city-palace");
    if (!p) throw new Error("Missing test place");
    expect(matchesFilter(p,"free",true)).toBe(false);
    expect(matchesFilter(p,"paid",true)).toBe(true);
    expect(matchesFilter(p,"visited",true)).toBe(true);
    expect(matchesFilter(p,"unvisited",true)).toBe(false);
    expect(searchPlace(p,"Rajasthan")).toBe(true);
    expect(searchPlace(p,"Egypt")).toBe(false);
  });
  it("offers more than 100 language choices", () => expect(LANGUAGES.length).toBeGreaterThan(100));
  it("translates supported demo phrases without claiming live mode", async () => expect(await demoTranslator.translate({text:"مرحبا",from:"ar",to:"en"})).toEqual({text:"Hello",mode:"demo"}));
  it("rejects unsupported phrases rather than fabricating a translation", async () => {
    await expect(demoTranslator.translate({text:"some unknown phrase",from:"en",to:"ja"})).rejects.toThrow("Live translation is not configured");
  });
  it("selects month-specific destination seasons", () => {
    expect(favorableMonth("giza",1)).toBe(true);
    expect(favorableMonth("giza",7)).toBe(false);
  });
});