// modules/designation/controller.js

const designationService = require("./designation.service");

class DesignationController {
  /* -------------------------------------------------------------------------- */
  /*                           Create Designation                               */
  /* -------------------------------------------------------------------------- */

  async create(req, res, next) {
    try {
      const designation = await designationService.create(req.body);

      return res.status(201).json({
        success: true,
        message: "Designation created successfully.",
        data: designation,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                        Get All Designations                                */
  /* -------------------------------------------------------------------------- */

  async getAll(req, res, next) {
    try {
      const result = await designationService.getAll(req.query);

      return res.status(200).json({
        success: true,
        message: "Designations fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                       Get Designation By ID                                */
  /* -------------------------------------------------------------------------- */

  async getById(req, res, next) {
    try {
      const designation = await designationService.getById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Designation fetched successfully.",
        data: designation,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                         Update Designation                                 */
  /* -------------------------------------------------------------------------- */

  async update(req, res, next) {
    try {
      const designation = await designationService.update(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Designation updated successfully.",
        data: designation,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                         Delete Designation                                 */
  /* -------------------------------------------------------------------------- */

  async delete(req, res, next) {
    try {
      const result = await designationService.delete(req.params.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DesignationController();