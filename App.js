() => (
    <View style={[styles.chatListBox, isTablet && styles.tabletChatSidebar]}>
      <View style={styles.topBar}>
        <Text style={styles.logoText}>Чаты</Text>
      </View>

      <View style={styles.foldersRow}>
        {[
          { key: 'all', label: 'Все' },
          { key: 'personal', label: 'Личные' },
          { key: 'nft', label: 'NFT-чаты 💎' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setSelectedFolder(tab.key)}
            style={[styles.folderPill, selectedFolder === tab.key && styles.folderPillActive]}
          >
            <Text
              style={[
                styles.folderLabel,
                selectedFolder === tab.key && styles.folderLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setActiveChatId(item.id)}
            style={[
              styles.chatRow,
              item.id === activeChatId && styles.chatRowActive,
            ]}
          >
            <View style={[styles.avatarMid, item.isNftGated && styles.avatarNftBorder]}>
              <Text style={styles.avatarLetter}>{item.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.chatTitle}>{item.name}</Text>
                <Text style={styles.chatTime}>{item.time}</Text>
              </View>
              <View style={styles.rowBetween}>{styl
