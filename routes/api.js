'use strict';

const IssueModel = require('../models').Issue;
const ProjectModel = require('../models').Project;

module.exports = function (app) {
  app
    .route('/api/issues/:project')

    // GET: Retrieve issues for a specific project, optionally filtered by query parameters
    .get(async (req, res) => {
      let projectName = req.params.project;

      try {
        const project = await ProjectModel.findOne({ name: projectName });

        if (!project) {
          res.json([{ error: 'project not found' }]);
          return;
        }

        const issues = await IssueModel.find({
          projectId: project._id,
          ...req.query,
        });

        if (!issues) {
          res.json([{ error: 'no issues found' }]);
          return;
        }

        res.json(issues);
        return;
      } catch (err) {
        res.json({ error: 'could not get', _id: _id || null });
      }
    })

    // POST: Create a new issue within a project
    .post(async (req, res) => {
      let projectName = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } =
        req.body;

      // Validate required fields
      if (!issue_title || !issue_text || !created_by) {
        res.json({ error: 'required field(s) missing' });
        return;
      }

      try {
        // Find or create the project
        let projectModel = await ProjectModel.findOne({ name: projectName });

        if (!projectModel) {
          projectModel = new ProjectModel({ name: projectName });
          projectModel = await projectModel.save();
        }

        // Create and save the issue
        const issueModel = new IssueModel({
          projectId: projectModel._id,
          issue_title: issue_title || '',
          issue_text: issue_text || '',
          created_on: new Date(),
          updated_on: new Date(),
          created_by: created_by || '',
          assigned_to: assigned_to || '',
          open: true,
          status_text: status_text || '',
        });

        const issue = await issueModel.save();
        res.json(issue);
      } catch {
        res.json({ error: 'could not post', _id: _id || null });
      }
    })

    // PUT: Update an existing issue
    .put(async (req, res) => {
      let projectName = req.params.project;

      const {
        _id,
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text,
        open,
      } = req.body;

      // Validate presence of _id
      if (!_id) {
        res.json({ error: 'missing _id' });
        return;
      }

      // Validate that at least one field is provided for update
      if (
        !issue_title &&
        !issue_text &&
        !created_by &&
        !assigned_to &&
        !status_text &&
        !open
      ) {
        return res.json({ error: 'no update field(s) sent', _id: _id || null });
      }

      try {
        const projectModel = await ProjectModel.findOne({ name: projectName });

        if (!projectModel) {
          throw new Error('project not found');
        }

        // Update the issue and return the new version
        const issue = await IssueModel.findByIdAndUpdate(
          _id,
          { ...req.body, updated_on: new Date() },
          { new: true }
        );

        if (!issue) {
          throw new Error('issue not found');
        }

        res.json({ result: 'successfully updated', _id: _id || null });
      } catch (err) {
        res.json({ error: 'could not update', _id: _id || null });
      }
    })

    // DELETE: Remove an issue from a project
    .delete(async (req, res) => {
      const projectName = req.params.project;
      const { _id } = req.body;

      // Validate presence of _id
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      try {
        const projectModel = await ProjectModel.findOne({ name: projectName });

        if (!projectModel) {
          return res.json({ error: 'could not delete', _id });
        }

        // Confirm issue exists before attempting deletion
        const issue = await IssueModel.findOne({
          _id,
          projectId: projectModel._id,
        });

        if (!issue) {
          return res.json({ error: 'could not delete', _id });
        }

        await IssueModel.deleteOne({ _id });

        return res.json({ result: 'successfully deleted', _id });
      } catch (err) {
        return res.json({ error: 'could not delete', _id });
      }
    });
};
