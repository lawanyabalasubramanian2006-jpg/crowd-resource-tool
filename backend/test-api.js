const assert = require('assert');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('--- Starting Automated API & Algorithm Verification Tests ---');

  // Test 1: Health check
  console.log('\n[1/7] Testing Health Check...');
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  assert.strictEqual(healthData.status, 'healthy');
  console.log('✓ Health check passed');

  // Test 2: Public Stats
  console.log('\n[2/7] Testing Community Stats (Max 100 Cap)...');
  const statsRes = await fetch(`${BASE_URL}/auth/stats`);
  const statsData = await statsRes.json();
  assert.strictEqual(statsData.maxMembers, 100);
  assert.ok(statsData.totalMembers >= 5);
  console.log(`✓ Stats verified: ${statsData.totalMembers}/100 members, ${statsData.totalRequests} requests, ${statsData.totalVotes} votes`);

  // Test 3: Public Rankings & Weighted Scoring Algorithm
  console.log('\n[3/7] Testing Algorithm & Ranking Order...');
  const rankRes = await fetch(`${BASE_URL}/ranking`);
  const rankData = await rankRes.json();
  assert.ok(Array.isArray(rankData.rankedRequests));
  assert.ok(rankData.rankedRequests.length > 0);

  const topItem = rankData.rankedRequests[0];
  assert.strictEqual(topItem.rank, 1);
  assert.ok(topItem.totalScore > 0 && topItem.totalScore <= 100);
  assert.ok(topItem.breakdown);
  assert.ok(topItem.breakdown.need);
  assert.ok(topItem.breakdown.urgency);
  assert.ok(topItem.breakdown.communityVotes);
  assert.ok(topItem.breakdown.waitingTime);
  assert.ok(topItem.explanation && topItem.explanation.length > 10);
  console.log(`✓ Top ranked item: "${topItem.title}" with score ${topItem.totalScore}/100`);
  console.log(`✓ Breakdown: Need=${topItem.breakdown.need.score}, Urg=${topItem.breakdown.urgency.score}, Votes=${topItem.breakdown.communityVotes.score}, Time=${topItem.breakdown.waitingTime.score}`);

  // Test 4: Member Registration
  console.log('\n[4/7] Testing Public Registration...');
  const testUsername = `user_test_${Date.now()}`;
  const testEmail = `test_${Date.now()}@community.org`;
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: testUsername,
      email: testEmail,
      password: 'password123'
    })
  });
  const regData = await regRes.json();
  assert.strictEqual(regRes.status, 201);
  assert.ok(regData.token);
  assert.strictEqual(regData.user.username, testUsername);
  const userToken = regData.token;
  console.log(`✓ Registered new community member: "${testUsername}"`);

  // Test 5: Member Login
  console.log('\n[5/7] Testing Member Login...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      usernameOrEmail: testUsername,
      password: 'password123'
    })
  });
  const loginData = await loginRes.json();
  assert.strictEqual(loginRes.status, 200);
  assert.ok(loginData.token);
  assert.strictEqual(loginData.user.hasVoted, false);
  console.log('✓ Login verified successfully');

  // Test 6: Member Resource Request Submission
  console.log('\n[6/7] Testing Request Submission...');
  const subRes = await fetch(`${BASE_URL}/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({
      title: 'Community Mobile First-Aid Tent',
      description: 'Rapid deployment weather-proof tent equipped for triage and medical support.',
      category: 'Healthcare',
      need_level: 5,
      urgency: 4,
      quantity_needed: 3
    })
  });
  const subData = await subRes.json();
  assert.strictEqual(subRes.status, 201);
  assert.strictEqual(subData.request.title, 'Community Mobile First-Aid Tent');
  const createdRequestId = subData.request.id;
  console.log(`✓ Created new request with ID: ${createdRequestId}`);

  // Test 7: Strict 1-Vote-Per-Member Rule
  console.log('\n[7/7] Testing 1-Vote-Per-Member Rule & Double Voting Prevention...');
  
  // First vote: should succeed
  const vote1Res = await fetch(`${BASE_URL}/votes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({ requestId: createdRequestId })
  });
  const vote1Data = await vote1Res.json();
  assert.strictEqual(vote1Res.status, 201);
  console.log('✓ First vote successfully recorded');

  // Second vote: should fail with 400 Bad Request
  const vote2Res = await fetch(`${BASE_URL}/votes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({ requestId: 1 })
  });
  const vote2Data = await vote2Res.json();
  assert.strictEqual(vote2Res.status, 400);
  console.log(`✓ Second vote correctly rejected: "${vote2Data.error}"`);

  // Verify vote status endpoint
  const myVoteRes = await fetch(`${BASE_URL}/votes/mine`, {
    headers: { 'Authorization': `Bearer ${userToken}` }
  });
  const myVoteData = await myVoteRes.json();
  assert.strictEqual(myVoteData.hasVoted, true);
  assert.strictEqual(myVoteData.votedRequestId, createdRequestId);
  console.log('✓ User vote state verified on /api/votes/mine');

  console.log('\n======================================================');
  console.log('🎉 ALL 7 TEST SUITES PASSED FLAWLESSLY! 🎉');
  console.log('======================================================\n');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
