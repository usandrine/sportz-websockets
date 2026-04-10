import { db } from './src/db/db.js';
import { matches } from './src/db/schema.js';
import { eq } from 'drizzle-orm';

// Barcelona vs Real Madrid match that started at 12:03 PM CAT
// CAT is UTC+2, so 12:03 CAT = 10:03 UTC
const MATCH_DATE = new Date('2026-04-10T10:03:00.000Z');

async function setupElClasico() {
    try {
        // Check if match already exists
        const existing = await db
            .select()
            .from(matches)
            .where(eq(matches.homeTeam, 'Barcelona'));

        if (existing.length > 0) {
            console.log('El Clasico match already exists!');
            console.log('Match details:', existing[0]);
            return existing[0];
        }

        // Create the match
        const [newMatch] = await db
            .insert(matches)
            .values({
                sport: 'football',
                championship: 'La Liga',
                homeTeam: 'Barcelona',
                awayTeam: 'Real Madrid',
                status: 'live',
                startTime: MATCH_DATE,
                homeScore: 0,
                awayScore: 0,
            })
            .returning();

        console.log('✅ El Clasico match created!');
        console.log('Match ID:', newMatch.id);
        console.log('Home Team: Barcelona');
        console.log('Away Team: Real Madrid');
        console.log('Status:', newMatch.status);
        console.log('Score: Barcelona 0 - 0 Real Madrid');
        console.log('Start Time:', newMatch.startTime);
        
        return newMatch;
    } catch (error) {
        console.error('❌ Error setting up match:', error);
        process.exit(1);
    }
}

setupElClasico().then(() => {
    console.log('\n🎯 Next steps:');
    console.log('1. Start the server: npm run dev');
    console.log('2. Score a goal for Barcelona:');
    console.log('   curl -X PATCH http://localhost:8000/matches/1/score \\');
    console.log('   -H "Content-Type: application/json" \\');
    console.log('   -d \'{"homeScore": 1, "awayScore": 0}\'');
    console.log('\n3. Connect to WebSocket ws://localhost:8000/ws to see live updates');
    process.exit(0);
});
