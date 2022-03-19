const assert = require('assert').strict;
const mockData = require('../mock/mockData.js');
const httpRequest = require('../libraries/httpRequest.js');

function countRooms(result) {
  return result.data.reduce(function (acc, b) {
    return acc + b.classroomList.length;
  }, 0);
}

async function runTests() {
  // 1. Default query across all buildings returns valid schema
  const allResult = mockData.queryMockClassrooms({ date: '0', node: '1', building: '' });
  assert.equal(allResult.code, 1);
  assert.ok(allResult.data.length > 0, 'Expected non-empty buildings for slot 1');
  for (const building of allResult.data) {
    assert.ok(building.teachingBuildingId);
    assert.ok(building.teachingBuildingName);
    assert.ok(Array.isArray(building.classroomList));
    for (const room of building.classroomList) {
      assert.ok(room.classroomId);
      assert.ok(room.classroomName);
      assert.ok(room.seatNumber > 0);
    }
  }

  // 2. Single and multi-building filters restrict output accurately
  const singleBuilding = mockData.queryMockClassrooms({ date: '0', node: '3', building: '001' });
  assert.equal(singleBuilding.data.length, 1);
  assert.equal(singleBuilding.data[0].teachingBuildingId, '001');

  const multiBuilding = mockData.queryMockClassrooms({ date: '0', node: '5', building: '001,004' });
  const ids = multiBuilding.data.map(function (b) {
    return b.teachingBuildingId;
  });
  assert.ok(ids.every(function (id) { return id === '001' || id === '004'; }));

  // 3. Unknown building triggers empty state
  const emptyResult = mockData.queryMockClassrooms({ date: '0', node: '1', building: '999' });
  assert.equal(emptyResult.code, 1);
  assert.equal(emptyResult.data.length, 0);

  // 4. Adding more periods monotonically narrows available classrooms
  const morning = mockData.queryMockClassrooms({ date: '0', node: '1,2', building: '' });
  const fullDay = mockData.queryMockClassrooms({ date: '0', node: '1,2,3,4,5', building: '' });
  assert.ok(countRooms(fullDay) <= countRooms(morning));

  // 5. Multi-date intersection narrows or preserves single-date availability
  const oneDay = mockData.queryMockClassrooms({ date: '0', node: '1', building: '' });
  const twoDays = mockData.queryMockClassrooms({ date: '0,1', node: '1', building: '' });
  assert.ok(countRooms(twoDays) <= countRooms(oneDay));

  // 6. Weekly status matrix HTML generation
  const statusHtml = mockData.buildMockStatusHtml('24', 5);
  assert.ok(statusHtml.includes('教十一楼'));
  assert.ok(statusHtml.includes('第5周'));
  assert.ok(statusHtml.includes('<table'));

  // 7. End-to-end httpRequest.find in default offline mock mode
  const apiRes = await httpRequest.find('classroom.php', { date: '0', node: '1,2', building: '001' }, 'POST');
  assert.equal(apiRes.code, 1);
  assert.equal(apiRes.data.length, 1);
  assert.equal(apiRes.data[0].teachingBuildingName, '教十一楼');

  console.log('All 7 mock data & request layer tests passed.');
}

runTests().catch(function (err) {
  console.error(err);
  process.exit(1);
});
