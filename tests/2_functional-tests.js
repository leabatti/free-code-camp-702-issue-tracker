const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
require('../db-connection');

chai.use(chaiHttp);

// Create an issue with every field: POST request to /api/issues/{project}
// Create an issue with only required fields: POST request to /api/issues/{project}
// Create an issue with missing required fields: POST request to /api/issues/{project}

// View issues on a project: GET request to /api/issues/{project}
// View issues on a project with one filter: GET request to /api/issues/{project}
// View issues on a project with multiple filters: GET request to /api/issues/{project}

// Update one field on an issue: PUT request to /api/issues/{project}
// Update multiple fields on an issue: PUT request to /api/issues/{project}
// Update an issue with missing _id: PUT request to /api/issues/{project}
// Update an issue with no fields to update: PUT request to /api/issues/{project}
// Update an issue with an invalid _id: PUT request to /api/issues/{project}

// Delete an issue: DELETE request to /api/issues/{project}
// Delete an issue with an invalid _id: DELETE request to /api/issues/{project}
// Delete an issue with missing _id: DELETE request to /api/issues/{project}

let issue1;
let issue2;

suite('Functional Tests', function () {
  suite('Routing Tests', function () {
    // POST request Tests
    suite('3 POST request Tests', function () {
      test('Create an issue with every field: POST request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .post('/api/issues/testing')
          .set('content-type', 'application/json')
          .send({
            issue_title: 'Issue 1',
            issue_text: 'Test',
            created_by: 'User',
            assigned_to: 'Help Desk',
            status_text: 'Not Done',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            issue1 = res.body;
            assert.equal(res.body.issue_title, 'Issue 1');
            assert.equal(res.body.issue_text, 'Test');
            assert.equal(res.body.created_by, 'User');
            assert.equal(res.body.assigned_to, 'Help Desk');
            assert.equal(res.body.status_text, 'Not Done');

            done();
          });
      }).timeout(10000);

      test('Create an issue with only required fields: POST request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .post('/api/issues/testing')
          .set('content-type', 'application/json')
          .send({
            issue_title: 'Issue 2',
            issue_text: 'Test',
            created_by: 'User',
            assigned_to: '',
            status_text: '',
          })
          .end(function (err, res) {
            if (err) return done(err);
            assert.equal(res.status, 200);
            assert.equal(res.body.issue_title, 'Issue 2');
            assert.equal(res.body.issue_text, 'Test');
            assert.equal(res.body.created_by, 'User');
            assert.equal(res.body.assigned_to, '');
            assert.equal(res.body.status_text, '');

            done();
          });
      }).timeout(5000);

      test('Create an issue with missing required fields: POST request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .post('/api/issues/testing')
          .set('content-type', 'application/json')
          .send({
            issue_title: '',
            issue_text: '',
            created_by: 'User',
            assigned_to: '',
            status_text: '',
          })
          .end(function (err, res) {
            if (err) return done(err);
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'required field(s) missing');

            done();
          });
      }).timeout(5000);
    });

    // GET request Tests
    suite('3 GET request Tests', function () {
      test('View issues on a project: GET request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .get('/api/issues/testing')
          .end(function (err, res) {
            assert.equal(res.status, 200);

            done();
          });
      });

      test('View issues on a project with one filter: GET request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .get('/api/issues/testing')
          .query({
            _id: issue1._id,
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body[0].issue_title, issue1.issue_title);
            assert.equal(res.body[0].issue_text, issue1.issue_text);

            done();
          });
      });

      test('View issues on a project with multiple filters: GET request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .get('/api/issues/testing')
          .query({
            issue_title: issue1.issue_title,
            issue_text: issue1.issue_text,
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body[0].issue_title, issue1.issue_title);
            assert.equal(res.body[0].issue_text, issue1.issue_text);

            done();
          });
      });
    });

    // PUT request tests
    suite('5 PUT request Tests', function () {
      test('Update one field on an issue: PUT request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .put('/api/issues/testing')
          .send({
            _id: issue1._id,
            issue_title: 'Updated Title',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.result, 'successfully updated');
            assert.equal(res.body._id, issue1._id);

            done();
          });
      });

      test('Update multiple fields on an issue: PUT request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .put('/api/issues/testing')
          .send({
            _id: issue1._id,
            issue_title: 'Updated Title',
            issue_text: 'Updated Text',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.result, 'successfully updated');
            assert.equal(res.body._id, issue1._id);

            done();
          });
      });

      test('Update an issue with missing _id: PUT request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .put('/api/issues/testing')
          .send({
            issue_title: 'Updated Title',
            issue_text: 'Updated Text',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'missing _id');

            done();
          });
      });

      test('Update an issue with no fields to update: PUT request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .put('/api/issues/testing')
          .send({
            _id: issue1._id,
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'no update field(s) sent');

            done();
          });
      });

      test('Update an issue with an invalid _id: PUT request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .put('/api/issues/testing')
          .send({
            _id: '682984dq1a25y745htz9531g',
            issue_title: 'Updated Title',
            issue_text: 'Updated Text',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'could not update');

            done();
          });
      });
    });

    // DELETE request tests
    suite('3 DELETE request Tests', function () {
      test('Delete an issue: DELETE request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .delete('/api/issues/testing')
          .send({
            _id: issue1._id,
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.result, 'successfully deleted');

            done();
          });
      });

      test('Delete an issue with an invalid _id: DELETE request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .delete('/api/issues/testing')
          .send({
            _id: '682984dq1a25y745htz9531g',
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'could not delete');

            done();
          });
      });

      test('Delete an issue with missing _id: DELETE request to /api/issues/{project}', function (done) {
        chai
          .request(server)
          .delete('/api/issues/testing')
          .send({})
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, 'missing _id');

            done();
          });
      });
    });
  });
});
