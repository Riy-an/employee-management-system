// modules/designation/service.js

const repository = require("./designation.repository");

class DesignationService {
  /* -------------------------------------------------------------------------- */
  /*                           Create Designation                               */
  /* -------------------------------------------------------------------------- */

  async create(payload) {
    const existingDesignation = await repository.findByTitle(
      payload.title
    );

    if (existingDesignation) {
      throw new Error("Designation already exists.");
    }

    return repository.create(payload);
  }

  /* -------------------------------------------------------------------------- */
  /*                         Get Designation By ID                              */
  /* -------------------------------------------------------------------------- */

  async getById(id) {
    const designation = await repository.findById(id);

    if (!designation) {
      throw new Error("Designation not found.");
    }

    return designation;
  }

  /* -------------------------------------------------------------------------- */
  /*                        Get All Designations                                */
  /* -------------------------------------------------------------------------- */

  async getAll(query) {
    return repository.findAll(query);
  }

  /* -------------------------------------------------------------------------- */
  /*                         Update Designation                                 */
  /* -------------------------------------------------------------------------- */

  async update(id, payload) {
    const designation = await repository.findById(id);

    if (!designation) {
      throw new Error("Designation not found.");
    }

    if (
      payload.title &&
      payload.title !== designation.title
    ) {
      const existingDesignation =
        await repository.findByTitle(payload.title);

      if (existingDesignation) {
        throw new Error("Designation title already exists.");
      }
    }

    return repository.update(id, payload);
  }

  /* -------------------------------------------------------------------------- */
  /*                         Delete Designation                                 */
  /* -------------------------------------------------------------------------- */

  async delete(id) {
    const designation = await repository.findById(id);

    if (!designation) {
      throw new Error("Designation not found.");
    }

    const employeeCount =
      await repository.employeeCount(id);

    if (employeeCount > 0) {
      throw new Error(
        "Cannot delete designation because it is assigned to one or more employees."
      );
    }

    await repository.delete(id);

    return {
      message: "Designation deleted successfully.",
    };
  }
}

module.exports = new DesignationService();