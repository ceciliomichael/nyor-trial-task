import { z } from "zod";

// ==========================================
// AGENT 1: RESEARCHER SCHEMA
// ==========================================
export const SingleTopicSchema = z.object({
  topic_name: z.string().describe("A punchy, descriptive name for the topic"),
  target_icp: z.enum(["Landlord", "PropertyManager", "Agent", "Investor"]).describe("The specific persona this topic targets"),
  pain_point: z.string().describe("The actual, grounded pain point discussed by the ICP in real life"),
  source_url: z.string().optional().describe("The exact URL from the Web Search Context where this pain point was found"),
  allspaces_solution_angle: z.string().describe("How this maps to one of the AllSpaces value props (e.g., Free to list, One platform)"),
  content_potential: z.number().min(1).max(10).describe("A strict whole number from 1 to 10 evaluating how painful this issue is (10 = extremely painful). NO NEGATIVE NUMBERS."),
  recommended_formats: z.array(z.string()).describe("Recommended content formats (e.g., 'LinkedIn Text Post', 'Short-form Video')"),
});

export const ResearcherTopicSchema = SingleTopicSchema.extend({
  rank: z.number().describe("The rank of this topic from 1 to 10 (1 is the absolute highest/most painful)."),
});

export const ResearcherOutputSchema = z.object({
  topics: z.array(ResearcherTopicSchema).length(10).describe("An array of EXACTLY 10 topics."),
});

export const ProducerSocialSchema = z.object({
  hook: z.string().describe("A strong, attention-grabbing hook that can be used across multiple assets"),
  linkedin_post: z.string().describe("A professional but conversational LinkedIn post"),
  reddit_post: z.string().describe("A Reddit-style post that helps first and never hard-sells"),
  short_captions: z.array(z.string()).describe("3-4 short captions for Instagram/Twitter"),
  claims_used: z.array(z.string()).describe("A list of the approved claims used in this bundle (e.g. 'free to list', 'list any type of space')"),
  chosen_cta: z.enum([
    "List your space free at AllSpaces.com",
    "AllSpaces.com — list any space, reach everyone",
    "It's free to list at AllSpaces.com"
  ]).describe("The one approved CTA chosen for this bundle"),
});

export const ProducerVideoSchema = z.object({
  video_script_15s: z.string().describe("A punchy 15-second video script for TikTok/Reels"),
  video_script_90s: z.string().describe("A longer 90-second script for deeper engagement"),
  youtube_script: z.string().describe("A full, detailed YouTube script covering the topic and integrating the AllSpaces solution"),
});

export const ProducerBlogSchema = z.object({
  seo_headline: z.string().describe("An SEO-optimized headline for a blog post on this topic"),
  blog_outline: z.string().describe("A detailed outline for a full blog post (H2s and H3s)"),
});

export const ProducerFullBundleSchema = ProducerSocialSchema.merge(ProducerVideoSchema).merge(ProducerBlogSchema);

// ==========================================
// AGENT 3: QA GUARD SCHEMA
// ==========================================
export const QABooleansSchema = z.object({
  helps_first: z.boolean().describe("True if the asset leads with value rather than a hard sell"),
  no_excessive_hype: z.boolean().describe("True if the tone is confident but avoids 'Amazing!', 'Revolutionary!', etc."),
  compliance_rule_followed: z.boolean().describe("Must be true. True if the content correctly uses 'building toward' for unverifiable future features."),
  tone_matches_platform: z.boolean().describe("True if the tone is appropriate for the platform (e.g., helpful peer on Reddit)"),
  no_forbidden_phrases: z.boolean().describe("True if there are NO forbidden phrases ('Check out!', 'guaranteed leads', competitor names)"),
  cta_approved: z.boolean().describe("True if the CTA is strictly one of the 3 approved CTAs"),
  allspaces_mention_natural: z.boolean().describe("True if the mention of AllSpaces feels organic, not forced"),
});

export const QAGuardOutputSchema = z.object({
  score: z.number().min(1).max(10).describe("Overall compliance score from 1-10 based on the brand brief"),
  checks: QABooleansSchema,
  is_flagged: z.boolean().describe("Must be true if score < 8 OR any boolean check is false"),
  flag_reasons: z.array(z.string()).optional().describe("If flagged, specific reasons why it failed"),
  rewrite_suggestions: z.string().optional().describe("If flagged, specific suggestions on how to fix the compliance issues"),
});
