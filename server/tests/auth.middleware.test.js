const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("auth middleware", () => {
  it("returns 401 Access denied when Authorization header is missing", () => {
    const req = { header: jest.fn().mockReturnValue(undefined) };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Access denied" });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 Invalid Token for a malformed JWT", () => {
    const req = { header: jest.fn().mockReturnValue("Bearer not-a-valid-jwt") };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid Token" });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 Invalid Token for a JWT signed with the wrong secret", () => {
    const badToken = jwt.sign({ id: "user-1" }, "different-secret");
    const req = { header: jest.fn().mockReturnValue(`Bearer ${badToken}`) };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid Token" });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 Invalid Token for an expired JWT", () => {
    const expiredToken = jwt.sign({ id: "user-1" }, process.env.JWT_SECRET, { expiresIn: -10 });
    const req = { header: jest.fn().mockReturnValue(`Bearer ${expiredToken}`) };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid Token" });
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches decoded payload to req.user and calls next() for a valid Bearer token", () => {
    const token = jwt.sign({ id: "user-123" }, process.env.JWT_SECRET, { expiresIn: "1h" });
    const req = { header: jest.fn().mockReturnValue(`Bearer ${token}`) };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual(expect.objectContaining({ id: "user-123" }));
    expect(res.status).not.toHaveBeenCalled();
  });

  it("accepts a valid raw token without the Bearer prefix", () => {
    const token = jwt.sign({ id: "user-456" }, process.env.JWT_SECRET, { expiresIn: "1h" });
    const req = { header: jest.fn().mockReturnValue(token) };
    const res = mockRes();
    const next = jest.fn();

    auth(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual(expect.objectContaining({ id: "user-456" }));
  });
});
