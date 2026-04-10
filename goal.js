import { db } from './src/db/db.js';
import { matches } from './src/db/schema.js';
import { eq } from 'drizzle-orm';

async function updateScore(matchId, homeScore, awayScore) {
    try {
        const [updated] = await db
            .update(matches)
            .set({ homeScore, awayScore })
            .where(eq(matches.id, matchId))
            .returning();

        console.log('⚽ GOAL! Score updated!');
        console.log(`${updated.homeTeam} ${updated.homeScore} - ${updated.awayScore} ${updated.awayTeam}`);
        console.log('Match Status:', updated.status);
        
        return updated;
    } catch (error) {
        console.error('❌ Error updating score:', error);
        process.exit(1);
    }
}

// Parse command line arguments
const args = process.argv.slice(2);
const matchId = parseInt(args[0]) || 1;
const homeScore = parseInt(args[1]);
const awayScore = parseInt(args[2]);

if (isNaN(homeScore) || isNaN(awayScore)) {
    console.log('Usage: node goal.js <matchId> <homeScore> <awayScore>');
    console.log('Example: node goal.js 1 1 0  (Barcelona scores 1 goal)');
    process.exit(1);
}

updateScore(matchId, homeScore, awayScore).then(() => process.exit(0));
