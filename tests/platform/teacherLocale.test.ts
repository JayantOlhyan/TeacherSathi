import {describe, expect, it, vi} from "vitest";
vi.mock("next-intl/server",()=>({getRequestConfig:(factory:unknown)=>factory}));
import getConfig from "@/i18n/request";

describe("Classroom language selection",()=>{
  it.each([["hi","hi"],["en","en"],["unknown","en"],[undefined,"en"]])("loads the requested dictionary for %s",async(input,locale)=>{
    const config = await getConfig({requestLocale:Promise.resolve(input)});
    expect(config.locale).toBe(locale);
    expect(config.messages).toHaveProperty("Footer.done",locale==="hi"?"पूर्ण":"Done");
  });
});
