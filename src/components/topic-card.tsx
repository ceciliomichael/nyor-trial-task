export interface Topic {
  rank: number;
  topic_name: string;
  target_icp: string;
  pain_point: string;
  source_url?: string;
  allspaces_solution_angle: string;
  content_potential: number;
  recommended_formats: string[];
}

export function TopicCard({ topic, isTopRanked }: { topic: Topic; isTopRanked: boolean }) {
  const rawScore = Number(topic.content_potential || 0);
  
  // Local models frequently ignore Zod schema constraints (min 1, max 10)
  // If it outputs a decimal (0.9), multiply it by 10 to get 9.0
  // If it outputs a percentage (90), divide it by 10 to get 9.0
  let normalizedScore = rawScore;
  if (rawScore > 0 && rawScore <= 1) {
    normalizedScore = rawScore * 10;
  } else if (rawScore > 10) {
    normalizedScore = rawScore / 10;
  }

  const displayScore = normalizedScore.toFixed(1).replace(/\.0$/, "");

  return (
    <div className={`p-6 border-2 flex flex-col gap-4 ${isTopRanked ? 'border-[var(--color-accent)] bg-white shadow-md' : 'border-black/10 bg-[var(--color-panel)]'}`}>
      <div className="flex justify-between items-start">
        <span className={`text-xs font-bold px-2 py-1 ${isTopRanked ? 'bg-[var(--color-accent)] text-white' : 'bg-black/10'}`}>
          Rank #{topic.rank}
        </span>
        <span className="text-xs font-bold uppercase tracking-wide text-black/50">{topic.target_icp}</span>
      </div>
      <h3 className="font-black text-xl leading-tight">{topic.topic_name}</h3>
      <p className="text-sm text-black/70 leading-relaxed flex-1">{topic.pain_point}</p>
      
      {topic.source_url && (
        <a href={topic.source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[var(--color-accent)] hover:underline truncate block">
          🔗 Source Citation
        </a>
      )}
      
      <div className="pt-4 border-t-2 border-black/5">
        <span className="text-xs font-bold text-black/40 uppercase">Content Potential</span>
        <div className="text-lg font-black">{displayScore}/10</div>
      </div>
    </div>
  );
}
