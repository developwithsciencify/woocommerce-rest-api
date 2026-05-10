'use strict';

function registerSystemMethods(Client) {
  Client.prototype.getReports = function getReports(type = 'sales') {
    return this.get(`reports/${encodeURIComponent(type)}`);
  };

  Client.prototype.getSystemStatus = function getSystemStatus() {
    return this.get('system_status');
  };

  Client.prototype.getShippingZones = function getShippingZones() {
    return this.get('shipping/zones');
  };
}

module.exports = {
  registerSystemMethods,
};
