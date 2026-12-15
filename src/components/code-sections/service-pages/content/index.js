import contentMarketing from "./content-marketing";
import websiteConversion from "./website-conversion";
import emailSms from "./email-sms";
import brandingReputation from "./branding-reputation";
import analyticsStrategy from "./analytics-strategy";
import leadGeneration from "./lead-generation";

// key = value of the "Page" select in Design Studio and of `page` in the server page files
export const SERVICE_CONTENT = {
  "content-marketing": contentMarketing,
  "website-conversion": websiteConversion,
  "email-sms": emailSms,
  "branding-reputation": brandingReputation,
  "analytics-strategy": analyticsStrategy,
  "lead-generation": leadGeneration,
};

export const SERVICE_PAGE_OPTIONS = [
  ["content-marketing", "Content Marketing"],
  ["website-conversion", "Website and Conversion Marketing"],
  ["email-sms", "Email and SMS Marketing"],
  ["branding-reputation", "Branding and Online Reputation"],
  ["analytics-strategy", "Analytics and Marketing Strategy"],
  ["lead-generation", "Lead Generation"],
];

export const getService = page => SERVICE_CONTENT[page] || SERVICE_CONTENT["content-marketing"];
