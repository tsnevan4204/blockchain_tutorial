// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleMessenger {
    struct Message {
        address sender;
        string content;
        uint256 timestamp;
    }

    Message[] public messages;

    function sendMessage(string calldata _content) external {
        messages.push(Message(msg.sender, _content, block.timestamp));
    }

    function getMessageCount() external view returns (uint256) {
        return messages.length;
    }
}
