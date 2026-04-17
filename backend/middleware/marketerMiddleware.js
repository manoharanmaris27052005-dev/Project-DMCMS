module.exports = (req, res, next) => {

if (req.user.role.toLowerCase() !== "marketer") {
return res.status(403).json({
message: "You can't Access Two roles at same browser"
});
}

next();

};